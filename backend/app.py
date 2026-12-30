import re
from datetime import date, datetime
from decimal import Decimal
from flask import Flask, jsonify, request
from flask_cors import CORS
import pymysql

from config import Config
from db import get_connection

app = Flask(__name__)
CORS(app, origins=Config.CORS_ORIGINS)

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
VALID_GENDERS = {"Male", "Female", "Other", "Prefer not to say"}
VALID_STATUSES = {"Active", "Inactive", "Graduated", "Suspended"}
SORTABLE_COLUMNS = {
    "student_code": "student_code",
    "first_name": "first_name",
    "last_name": "last_name",
    "email": "email",
    "department": "department",
    "year_level": "year_level",
    "gpa": "gpa",
    "status": "status",
    "enrollment_date": "enrollment_date",
    "created_at": "created_at",
}


def serialize_row(row: dict | None) -> dict | None:
    if row is None:
        return None
    out = {}
    for key, value in row.items():
        if isinstance(value, (date, datetime)):
            out[key] = value.isoformat()
        elif isinstance(value, Decimal):
            out[key] = float(value)
        else:
            out[key] = value
    return out


def parse_date(value: str | None, field_name: str, required: bool = False):
    if value is None or str(value).strip() == "":
        if required:
            return None, f"{field_name} is required."
        return None, None
    raw = str(value).strip()
    try:
        parsed = date.fromisoformat(raw)
        return parsed.isoformat(), None
    except ValueError:
        return None, f"{field_name} must be a valid date (YYYY-MM-DD)."


def validate_student_payload(data: dict, partial: bool = False):
    errors = {}
    cleaned = {}

    if not isinstance(data, dict):
        return None, {"body": "Request body must be a JSON object."}

    def check_required_str(field: str, label: str, max_len: int):
        if partial and field not in data:
            return
        val = (data.get(field) or "").strip() if data.get(field) is not None else ""
        if not val:
            errors[field] = f"{label} is required."
        elif len(val) > max_len:
            errors[field] = f"{label} must be at most {max_len} characters."
        else:
            cleaned[field] = val

    check_required_str("student_code", "Student ID", 20)
    check_required_str("first_name", "First name", 60)
    check_required_str("last_name", "Last name", 60)
    check_required_str("department", "Department", 80)

    if not partial or "email" in data:
        email = (data.get("email") or "").strip().lower()
        if not email:
            errors["email"] = "Email is required."
        elif len(email) > 120:
            errors["email"] = "Email must be at most 120 characters."
        elif not EMAIL_REGEX.match(email):
            errors["email"] = "Please enter a valid email address."
        else:
            cleaned["email"] = email

    if not partial or "phone" in data:
        phone = (data.get("phone") or "").strip() if data.get("phone") is not None else ""
        if len(phone) > 25:
            errors["phone"] = "Phone number must be at most 25 characters."
        else:
            cleaned["phone"] = phone or None

    if not partial or "date_of_birth" in data:
        dob, err = parse_date(data.get("date_of_birth"), "Date of birth", required=False)
        if err:
            errors["date_of_birth"] = err
        else:
            cleaned["date_of_birth"] = dob

    if not partial or "gender" in data:
        gender = (data.get("gender") or "Prefer not to say").strip()
        if gender not in VALID_GENDERS:
            errors["gender"] = f"Gender must be one of: {', '.join(sorted(VALID_GENDERS))}."
        else:
            cleaned["gender"] = gender

    if not partial or "year_level" in data:
        raw_year = data.get("year_level", 1)
        try:
            year = int(raw_year)
            if not 1 <= year <= 4:
                raise ValueError()
            cleaned["year_level"] = year
        except (TypeError, ValueError):
            errors["year_level"] = "Year level must be an integer between 1 and 4."

    if not partial or "gpa" in data:
        raw_gpa = data.get("gpa")
        if raw_gpa is None or str(raw_gpa).strip() == "":
            cleaned["gpa"] = None
        else:
            try:
                gpa = float(raw_gpa)
                if not 0.0 <= gpa <= 4.0:
                    raise ValueError()
                cleaned["gpa"] = round(gpa, 2)
            except (TypeError, ValueError):
                errors["gpa"] = "GPA must be a number between 0.00 and 4.00."

    if not partial or "status" in data:
        status = (data.get("status") or "Active").strip()
        if status not in VALID_STATUSES:
            errors["status"] = f"Status must be one of: {', '.join(sorted(VALID_STATUSES))}."
        else:
            cleaned["status"] = status

    if not partial or "enrollment_date" in data:
        enroll, err = parse_date(data.get("enrollment_date"), "Enrollment date", required=True)
        if err:
            errors["enrollment_date"] = err
        else:
            cleaned["enrollment_date"] = enroll

    if not partial or "address" in data:
        address = (data.get("address") or "").strip() if data.get("address") is not None else ""
        cleaned["address"] = address or None

    return cleaned, errors


def handle_db_error(exc: Exception):
    if isinstance(exc, pymysql.err.IntegrityError) and exc.args:
        code = exc.args[0]
        if code == 1062:
            msg = str(exc.args[1]) if len(exc.args) > 1 else ""
            if "email" in msg.lower():
                return jsonify({"error": "A student with this email already exists."}), 409
            if "student_code" in msg.lower():
                return jsonify({"error": "A student with this Student ID already exists."}), 409
            return jsonify({"error": "Duplicate record violates a unique constraint."}), 409
    return jsonify({"error": f"Database error: {str(exc)}"}), 500


@app.route("/api/health", methods=["GET"])
def health_check():
    try:
        conn = get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute("SELECT 1 AS ok")
                cursor.fetchone()
        finally:
            conn.close()
        return jsonify({"status": "ok", "database": "connected"})
    except Exception as exc:
        return (
            jsonify(
                {
                    "status": "degraded",
                    "database": "disconnected",
                    "message": str(exc),
                }
            ),
            503,
        )


@app.route("/api/stats", methods=["GET"])
def get_stats():
    try:
        conn = get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT
                        COUNT(*) AS total_students,
                        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active_students,
                        SUM(CASE WHEN status = 'Graduated' THEN 1 ELSE 0 END) AS graduated_students,
                        SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) AS inactive_students,
                        ROUND(AVG(gpa), 2) AS avg_gpa
                    FROM students
                    """
                )
                summary = cursor.fetchone() or {}

                cursor.execute(
                    """
                    SELECT department, COUNT(*) AS count
                    FROM students
                    GROUP BY department
                    ORDER BY count DESC, department ASC
                    """
                )
                departments = cursor.fetchall() or []
        finally:
            conn.close()

        return jsonify(
            {
                "total_students": int(summary.get("total_students") or 0),
                "active_students": int(summary.get("active_students") or 0),
                "graduated_students": int(summary.get("graduated_students") or 0),
                "inactive_students": int(summary.get("inactive_students") or 0),
                "avg_gpa": float(summary["avg_gpa"]) if summary.get("avg_gpa") is not None else None,
                "departments": departments,
            }
        )
    except Exception as exc:
        return handle_db_error(exc)


@app.route("/api/students", methods=["GET"])
def list_students():
    q = (request.args.get("q") or "").strip()
    department = (request.args.get("department") or "").strip()
    status = (request.args.get("status") or "").strip()
    year_level = (request.args.get("year_level") or "").strip()
    sort_key = request.args.get("sort", "created_at")
    order = request.args.get("order", "desc").lower()
    order_sql = "ASC" if order == "asc" else "DESC"
    sort_col = SORTABLE_COLUMNS.get(sort_key, "created_at")

    try:
        page = max(1, int(request.args.get("page", 1)))
    except ValueError:
        page = 1
    try:
        limit = min(100, max(1, int(request.args.get("limit", 10))))
    except ValueError:
        limit = 10

    offset = (page - 1) * limit
    conditions = []
    params = []

    if q:
        like = f"%{q}%"
        conditions.append(
            "(student_code LIKE %s OR first_name LIKE %s OR last_name LIKE %s "
            "OR CONCAT(first_name, ' ', last_name) LIKE %s OR email LIKE %s OR department LIKE %s)"
        )
        params.extend([like, like, like, like, like, like])

    if department:
        conditions.append("department = %s")
        params.append(department)

    if status:
        conditions.append("status = %s")
        params.append(status)

    if year_level:
        try:
            conditions.append("year_level = %s")
            params.append(int(year_level))
        except ValueError:
            pass

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""

    try:
        conn = get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute(f"SELECT COUNT(*) AS total FROM students {where_clause}", params)
                total = int(cursor.fetchone()["total"])

                query = (
                    f"SELECT * FROM students {where_clause} "
                    f"ORDER BY {sort_col} {order_sql}, id DESC "
                    f"LIMIT %s OFFSET %s"
                )
                cursor.execute(query, params + [limit, offset])
                rows = [serialize_row(r) for r in cursor.fetchall()]
        finally:
            conn.close()

        total_pages = max(1, (total + limit - 1) // limit)
        return jsonify(
            {
                "data": rows,
                "pagination": {
                    "page": page,
                    "limit": limit,
                    "total": total,
                    "total_pages": total_pages,
                },
            }
        )
    except Exception as exc:
        return handle_db_error(exc)


@app.route("/api/students/<int:student_id>", methods=["GET"])
def get_student(student_id: int):
    try:
        conn = get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute("SELECT * FROM students WHERE id = %s", (student_id,))
                row = cursor.fetchone()
        finally:
            conn.close()

        if not row:
            return jsonify({"error": "Student not found."}), 404
        return jsonify(serialize_row(row))
    except Exception as exc:
        return handle_db_error(exc)


@app.route("/api/students", methods=["POST"])
def create_student():
    data = request.get_json(silent=True)
    cleaned, errors = validate_student_payload(data, partial=False)
    if errors:
        return jsonify({"error": "Validation failed.", "fields": errors}), 400

    columns = list(cleaned.keys())
    placeholders = ", ".join(["%s"] * len(columns))
    col_sql = ", ".join(columns)
    values = [cleaned[c] for c in columns]

    try:
        conn = get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute(
                    f"INSERT INTO students ({col_sql}) VALUES ({placeholders})",
                    values,
                )
                new_id = cursor.lastrowid
                cursor.execute("SELECT * FROM students WHERE id = %s", (new_id,))
                created = cursor.fetchone()
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

        return jsonify(serialize_row(created)), 201
    except Exception as exc:
        return handle_db_error(exc)


@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id: int):
    data = request.get_json(silent=True)
    cleaned, errors = validate_student_payload(data, partial=True)
    if errors:
        return jsonify({"error": "Validation failed.", "fields": errors}), 400
    if not cleaned:
        return jsonify({"error": "No valid fields provided for update."}), 400

    set_clause = ", ".join([f"{col} = %s" for col in cleaned.keys()])
    values = list(cleaned.values()) + [student_id]

    try:
        conn = get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute("SELECT id FROM students WHERE id = %s", (student_id,))
                if not cursor.fetchone():
                    return jsonify({"error": "Student not found."}), 404

                cursor.execute(f"UPDATE students SET {set_clause} WHERE id = %s", values)
                cursor.execute("SELECT * FROM students WHERE id = %s", (student_id,))
                updated = cursor.fetchone()
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

        return jsonify(serialize_row(updated))
    except Exception as exc:
        return handle_db_error(exc)


@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id: int):
    try:
        conn = get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute("DELETE FROM students WHERE id = %s", (student_id,))
                deleted = cursor.rowcount
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

        if deleted == 0:
            return jsonify({"error": "Student not found."}), 404
        return jsonify({"message": "Student deleted successfully.", "id": student_id})
    except Exception as exc:
        return handle_db_error(exc)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=Config.FLASK_PORT, debug=Config.FLASK_DEBUG)
