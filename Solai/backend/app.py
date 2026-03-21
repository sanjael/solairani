import os
import uuid
import hashlib
from dotenv import load_dotenv
load_dotenv()
from flask import Flask, jsonify, request, make_response
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from markupsafe import escape
from datetime import datetime
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

app = Flask(__name__)



CORS(app, supports_credentials=True)

@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        response = make_response()
        response.headers.add("Access-Control-Allow-Origin", "https://solairani.vercel.app")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
        response.headers.add("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
        return response
    
@app.after_request
def after_request(response):
    response.headers.add("Access-Control-Allow-Origin", "https://solairani.vercel.app")
    response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
    response.headers.add("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
    return response

@app.route("/")
def home():
    return "Solairani Backend Running 🚀"

# ─── CORS Configuration ─────────────────────────────────────
# ─── Database Configuration ─────────────────────────────────
# Uses DATABASE_URL environment variable in production (Railway will set this automatically).
# Falls back to local MySQL for development.
DATABASE_URL = os.environ.get('DATABASE_URL')
if not DATABASE_URL:
    # Local dev only — never commit real credentials
    raise Exception("❌ DATABASE_URL not set. Please configure it in Render.")
app.config['SQLALCHEMY_DATABASE_URI'] = DATABASE_URL
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
# Secret key — must be set via environment variable in production
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-only-change-in-production')

db = SQLAlchemy(app)

# ─── Models ─────────────────────────────────────────────────────────────────

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    auth_token = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Employee(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), nullable=True)
    role = db.Column(db.String(50), nullable=True)
    joining_date = db.Column(db.Date, nullable=True)
    photo_url = db.Column(db.String(255), nullable=True)

class Attendance(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employee.id'), nullable=False)
    date = db.Column(db.Date, nullable=False)
    check_in = db.Column(db.Time, nullable=True)
    check_out = db.Column(db.Time, nullable=True)
    status = db.Column(db.String(20), nullable=False)
    remarks = db.Column(db.Text, nullable=True)

class Income(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False)
    scrap_type = db.Column(db.String(50), nullable=False)
    weight = db.Column(db.Float, nullable=False)
    rate = db.Column(db.Float, nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    customer_name = db.Column(db.String(100), nullable=True)
    payment_mode = db.Column(db.String(50), nullable=False)

class Expense(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    payment_mode = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text, nullable=True)
    bill_number = db.Column(db.String(50), nullable=True)

class ScrapCollection(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    recorded_at = db.Column(db.DateTime, default=datetime.utcnow)
    vehicle_number = db.Column(db.String(50), nullable=False)
    driver_name = db.Column(db.String(100), nullable=True)
    scrap_type = db.Column(db.String(50), nullable=False)
    weight = db.Column(db.Float, nullable=False)
    rate = db.Column(db.Float, nullable=False)
    total_value = db.Column(db.Float, nullable=False)
    customer_name = db.Column(db.String(100), nullable=True)
    customer_phone = db.Column(db.String(20), nullable=True)
    customer_address = db.Column(db.Text, nullable=True)
    photo_url = db.Column(db.String(255), nullable=True)

class LoadDispatch(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    recorded_at = db.Column(db.DateTime, default=datetime.utcnow)
    vehicle_number = db.Column(db.String(50), nullable=False)
    destination = db.Column(db.String(100), nullable=False)
    scrap_type = db.Column(db.String(50), nullable=False)
    weight = db.Column(db.Float, nullable=False)
    rate = db.Column(db.Float, nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(50), nullable=False)

class BusinessmanEntry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False)
    businessman_name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), nullable=True)
    entry_type = db.Column(db.String(50), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text, nullable=True)
    payment_mode = db.Column(db.String(50), nullable=False)

class LabourFinance(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False)
    labour_name = db.Column(db.String(100), nullable=False)
    entry_type = db.Column(db.String(50), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text, nullable=True)
    payment_mode = db.Column(db.String(50), nullable=False, default='Cash')

# ─── Routes ─────────────────────────────────────────────────────────────────

@app.route('/api/status')
def status():
    return jsonify({"message": "Solairani API is running", "status": "success"})

# ─── Auth Routes ─────────────────────────────────────────────────────────────

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({"error": "Name, email, and password are required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email is already registered"}), 409

    raw_token = str(uuid.uuid4())
    token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
    user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        auth_token=token_hash
    )
    db.session.add(user)
    db.session.commit()
    return jsonify({
        "message": "Registration successful",
        "token": raw_token,
        "user": {"id": user.id, "name": user.name, "email": user.email}
    }), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password"}), 401

    # Refresh token on each login
    raw_token = str(uuid.uuid4())
    user.auth_token = hashlib.sha256(raw_token.encode()).hexdigest()
    db.session.commit()
    return jsonify({
        "message": "Login successful",
        "token": raw_token,
        "user": {"id": user.id, "name": user.name, "email": user.email}
    })

@app.route('/api/auth/me', methods=['GET'])
def me():
    raw_token = request.headers.get('Authorization', '').replace('Bearer ', '')
    if not raw_token:
        return jsonify({"error": "No token provided"}), 401
    token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
    user = User.query.filter_by(auth_token=token_hash).first()
    if not user:
        return jsonify({"error": "Invalid or expired token"}), 401
    return jsonify({"id": user.id, "name": user.name, "email": user.email})

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    raw_token = request.headers.get('Authorization', '').replace('Bearer ', '')
    token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
    user = User.query.filter_by(auth_token=token_hash).first()
    if user:
        user.auth_token = None
        db.session.commit()
    return jsonify({"message": "Logged out"})


@app.route('/api/employees', methods=['GET', 'POST'])
def handle_employees():
    if request.method == 'POST':
        data = request.json
        new_emp = Employee(
            name=data['name'],
            phone=data.get('phone'),
            role=data.get('role'),
            joining_date=datetime.strptime(data['joiningDate'], '%Y-%m-%d').date() if data.get('joiningDate') else None
        )
        db.session.add(new_emp)
        db.session.commit()
        return jsonify({"message": "Employee created", "id": new_emp.id}), 201
    else:
        employees = Employee.query.all()
        return jsonify([{'id': e.id, 'name': e.name, 'phone': e.phone, 'role': e.role} for e in employees])

@app.route('/api/employees/<int:id>', methods=['PUT', 'DELETE'])
def handle_employee(id):
    emp = Employee.query.get_or_404(id)
    if request.method == 'PUT':
        data = request.json
        emp.name = data.get('name', emp.name)
        emp.phone = data.get('phone', emp.phone)
        emp.role = data.get('role', emp.role)
        if data.get('joiningDate'):
            emp.joining_date = datetime.strptime(data['joiningDate'], '%Y-%m-%d').date()
        db.session.commit()
        return jsonify({"message": "Employee updated"})
    if request.method == 'DELETE':
        Attendance.query.filter_by(employee_id=id).delete()
        db.session.delete(emp)
        db.session.commit()
        return jsonify({"message": "Employee deleted"})

# Attendance Routes
@app.route('/api/attendance', methods=['GET', 'POST'])
def handle_attendance():
    if request.method == 'POST':
        data = request.json
        att = Attendance(
            employee_id=data['employeeId'],
            date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
            status=data['status'],
            remarks=data.get('remarks')
        )
        if data.get('checkIn'):
            att.check_in = datetime.strptime(data['checkIn'], '%H:%M').time()
        if data.get('checkOut'):
            att.check_out = datetime.strptime(data['checkOut'], '%H:%M').time()
        db.session.add(att)
        db.session.commit()
        return jsonify({"message": "Attendance marked", "id": att.id}), 201
    else:
        date_str = request.args.get('date')
        query = Attendance.query
        if date_str:
            d = datetime.strptime(date_str, '%Y-%m-%d').date()
            query = query.filter_by(date=d)
        records = query.all()
        result = []
        for r in records:
            emp = Employee.query.get(r.employee_id)
            result.append({
                'id': r.id, 'employeeId': r.employee_id, 'employeeName': emp.name if emp else 'Unknown',
                'date': str(r.date), 'status': r.status, 'remarks': r.remarks,
                'checkIn': str(r.check_in) if r.check_in else None, 'checkOut': str(r.check_out) if r.check_out else None
            })
        return jsonify(result)

@app.route('/api/attendance/<int:id>', methods=['PUT', 'DELETE'])
def handle_single_attendance(id):
    att = Attendance.query.get_or_404(id)
    if request.method == 'PUT':
        data = request.json
        if data.get('date'):
            att.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        att.status = data.get('status', att.status)
        att.remarks = data.get('remarks', att.remarks)
        if 'checkIn' in data:
            att.check_in = datetime.strptime(data['checkIn'], '%H:%M').time() if data['checkIn'] else None
        if 'checkOut' in data:
            att.check_out = datetime.strptime(data['checkOut'], '%H:%M').time() if data['checkOut'] else None
        db.session.commit()
        return jsonify({"message": "Attendance updated"})
    if request.method == 'DELETE':
        db.session.delete(att)
        db.session.commit()
        return jsonify({"message": "Attendance deleted"})

# Finance Routes - Income
@app.route('/api/finance/income', methods=['GET', 'POST'])
def handle_income():
    if request.method == 'POST':
        data = request.json
        inc = Income(
            date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
            scrap_type=data['scrapType'],
            weight=float(data['weight']),
            rate=float(data['rate']),
            total_amount=float(data['weight']) * float(data['rate']),
            customer_name=data.get('customerName'),
            payment_mode=data['paymentMode']
        )
        db.session.add(inc)
        db.session.commit()
        return jsonify({"message": "Income added"}), 201
    else:
        incomes = Income.query.order_by(Income.date.desc()).all()
        return jsonify([{'id': i.id, 'date': str(i.date), 'scrapType': i.scrap_type, 'weight': i.weight, 'rate': i.rate, 'totalAmount': i.total_amount, 'customerName': i.customer_name, 'paymentMode': i.payment_mode} for i in incomes])

@app.route('/api/finance/income/<int:id>', methods=['PUT', 'DELETE'])
def handle_single_income(id):
    inc = Income.query.get_or_404(id)
    if request.method == 'PUT':
        data = request.json
        if data.get('date'): inc.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        inc.scrap_type = data.get('scrapType', inc.scrap_type)
        inc.weight = float(data.get('weight', inc.weight))
        inc.rate = float(data.get('rate', inc.rate))
        inc.total_amount = inc.weight * inc.rate
        inc.customer_name = data.get('customerName', inc.customer_name)
        inc.payment_mode = data.get('paymentMode', inc.payment_mode)
        db.session.commit()
        return jsonify({"message": "Income updated"})
    if request.method == 'DELETE':
        db.session.delete(inc)
        db.session.commit()
        return jsonify({"message": "Income deleted"})

# Finance Routes - Expense
@app.route('/api/finance/expense', methods=['GET', 'POST'])
def handle_expense():
    if request.method == 'POST':
        data = request.json
        exp = Expense(date=datetime.strptime(data['date'], '%Y-%m-%d').date(), category=data['category'], amount=float(data['amount']), payment_mode=data['paymentMode'], description=data.get('description'), bill_number=data.get('billNumber'))
        db.session.add(exp)
        db.session.commit()
        return jsonify({"message": "Expense added"}), 201
    else:
        expenses = Expense.query.order_by(Expense.date.desc()).all()
        return jsonify([{'id': e.id, 'date': str(e.date), 'category': e.category, 'amount': e.amount, 'paymentMode': e.payment_mode, 'description': e.description, 'billNumber': e.bill_number} for e in expenses])

@app.route('/api/finance/expense/<int:id>', methods=['PUT', 'DELETE'])
def handle_single_expense(id):
    exp = Expense.query.get_or_404(id)
    if request.method == 'PUT':
        data = request.json
        if data.get('date'): exp.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        exp.category = data.get('category', exp.category)
        exp.amount = float(data.get('amount', exp.amount))
        exp.payment_mode = data.get('paymentMode', exp.payment_mode)
        exp.description = data.get('description', exp.description)
        exp.bill_number = data.get('billNumber', exp.bill_number)
        db.session.commit()
        return jsonify({"message": "Expense updated"})
    if request.method == 'DELETE':
        db.session.delete(exp)
        db.session.commit()
        return jsonify({"message": "Expense deleted"})

# Finance Routes - Businessman Entry
@app.route('/api/finance/businessman', methods=['GET', 'POST'])
def handle_businessman():
    if request.method == 'POST':
        data = request.json
        entry = BusinessmanEntry(date=datetime.strptime(data['date'], '%Y-%m-%d').date(), businessman_name=data['businessmanName'], phone=data.get('phone'), entry_type=data['entryType'], amount=float(data['amount']), description=data.get('description'), payment_mode=data['paymentMode'])
        db.session.add(entry)
        db.session.commit()
        return jsonify({"message": "Businessman entry added"}), 201
    else:
        entries = BusinessmanEntry.query.order_by(BusinessmanEntry.date.desc()).all()
        return jsonify([{'id': e.id, 'date': str(e.date), 'businessmanName': e.businessman_name, 'phone': e.phone, 'entryType': e.entry_type, 'amount': e.amount, 'description': e.description, 'paymentMode': e.payment_mode} for e in entries])

@app.route('/api/finance/businessman/<int:id>', methods=['PUT', 'DELETE'])
def handle_single_businessman(id):
    entry = BusinessmanEntry.query.get_or_404(id)
    if request.method == 'PUT':
        data = request.json
        if data.get('date'): entry.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        entry.businessman_name = data.get('businessmanName', entry.businessman_name)
        entry.phone = data.get('phone', entry.phone)
        entry.entry_type = data.get('entryType', entry.entry_type)
        entry.amount = float(data.get('amount', entry.amount))
        entry.description = data.get('description', entry.description)
        entry.payment_mode = data.get('paymentMode', entry.payment_mode)
        db.session.commit()
        return jsonify({"message": "Businessman entry updated"})
    if request.method == 'DELETE':
        db.session.delete(entry)
        db.session.commit()
        return jsonify({"message": "Businessman entry deleted"})

# Finance Routes - Labour Finance
@app.route('/api/finance/labour', methods=['GET', 'POST'])
def handle_labour_finance():
    if request.method == 'POST':
        data = request.json
        entry = LabourFinance(date=datetime.strptime(data['date'], '%Y-%m-%d').date(), labour_name=data['labourName'], entry_type=data['entryType'], amount=float(data['amount']), description=data.get('description'), payment_mode=data.get('paymentMode', 'Cash'))
        db.session.add(entry)
        db.session.commit()
        return jsonify({"message": "Labour finance entry added"}), 201
    else:
        entries = LabourFinance.query.order_by(LabourFinance.date.desc()).all()
        return jsonify([{'id': e.id, 'date': str(e.date), 'labourName': e.labour_name, 'entryType': e.entry_type, 'amount': e.amount, 'description': e.description, 'paymentMode': e.payment_mode} for e in entries])

@app.route('/api/finance/labour/<int:id>', methods=['PUT', 'DELETE'])
def handle_single_labour_finance(id):
    entry = LabourFinance.query.get_or_404(id)
    if request.method == 'PUT':
        data = request.json
        if data.get('date'): entry.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        entry.labour_name = data.get('labourName', entry.labour_name)
        entry.entry_type = data.get('entryType', entry.entry_type)
        entry.amount = float(data.get('amount', entry.amount))
        entry.description = data.get('description', entry.description)
        entry.payment_mode = data.get('paymentMode', entry.payment_mode)
        db.session.commit()
        return jsonify({"message": "Labour finance entry updated"})
    if request.method == 'DELETE':
        db.session.delete(entry)
        db.session.commit()
        return jsonify({"message": "Labour finance entry deleted"})

# Load Collection Routes
@app.route('/api/loads/collection', methods=['GET', 'POST'])
def handle_collection():
    if request.method == 'POST':
        data = request.json
        dt_str = data['datetime']
        dt_obj = datetime.strptime(dt_str, '%Y-%m-%dT%H:%M') if 'T' in dt_str else datetime.strptime(dt_str, '%Y-%m-%d %H:%M:%S')
        col = ScrapCollection(recorded_at=dt_obj, vehicle_number=data['vehicleNumber'], driver_name=data.get('driverName'), scrap_type=data['scrapType'], weight=float(data['weight']), rate=float(data['rate']), total_value=float(data['weight']) * float(data['rate']), customer_name=data.get('customerName'))
        db.session.add(col)
        db.session.commit()
        return jsonify({"message": "Collection added"}), 201
    else:
        cols = ScrapCollection.query.order_by(ScrapCollection.recorded_at.desc()).all()
        return jsonify([{'id': c.id, 'datetime': str(c.recorded_at), 'vehicleNumber': c.vehicle_number, 'scrapType': c.scrap_type, 'weight': c.weight, 'rate': c.rate, 'totalValue': c.total_value, 'customerName': c.customer_name} for c in cols])

@app.route('/api/loads/collection/<int:id>', methods=['PUT', 'DELETE'])
def handle_single_collection(id):
    col = ScrapCollection.query.get_or_404(id)
    if request.method == 'PUT':
        data = request.json
        if data.get('datetime'):
            dt_str = data['datetime']
            col.recorded_at = datetime.strptime(dt_str, '%Y-%m-%dT%H:%M') if 'T' in dt_str else datetime.strptime(dt_str, '%Y-%m-%d %H:%M:%S')
        col.vehicle_number = data.get('vehicleNumber', col.vehicle_number)
        col.driver_name = data.get('driverName', col.driver_name)
        col.scrap_type = data.get('scrapType', col.scrap_type)
        if 'weight' in data and 'rate' in data:
            col.weight = float(data['weight'])
            col.rate = float(data['rate'])
            col.total_value = col.weight * col.rate
        col.customer_name = data.get('customerName', col.customer_name)
        db.session.commit()
        return jsonify({"message": "Collection updated"})
    if request.method == 'DELETE':
        db.session.delete(col)
        db.session.commit()
        return jsonify({"message": "Collection deleted"})

# Load Dispatch Routes
@app.route('/api/loads/dispatch', methods=['GET', 'POST'])
def handle_dispatch():
    if request.method == 'POST':
        data = request.json
        dt_str = data['datetime']
        dt_obj = datetime.strptime(dt_str, '%Y-%m-%dT%H:%M') if 'T' in dt_str else datetime.strptime(dt_str, '%Y-%m-%d %H:%M:%S')
        disp = LoadDispatch(recorded_at=dt_obj, vehicle_number=data['vehicleNumber'], destination=data['destination'], scrap_type=data['scrapType'], weight=float(data['weight']), rate=float(data['rate']), total_amount=float(data['weight']) * float(data['rate']), status=data['status'])
        db.session.add(disp)
        db.session.commit()
        return jsonify({"message": "Dispatch added"}), 201
    else:
        disps = LoadDispatch.query.order_by(LoadDispatch.recorded_at.desc()).all()
        return jsonify([{'id': d.id, 'datetime': str(d.recorded_at), 'vehicleNumber': d.vehicle_number, 'destination': d.destination, 'scrapType': d.scrap_type, 'weight': d.weight, 'rate': d.rate, 'totalAmount': d.total_amount, 'status': d.status} for d in disps])

@app.route('/api/loads/dispatch/<int:id>', methods=['PUT', 'DELETE'])
def handle_single_dispatch(id):
    disp = LoadDispatch.query.get_or_404(id)
    if request.method == 'PUT':
        data = request.json
        if data.get('datetime'):
            dt_str = data['datetime']
            disp.recorded_at = datetime.strptime(dt_str, '%Y-%m-%dT%H:%M') if 'T' in dt_str else datetime.strptime(dt_str, '%Y-%m-%d %H:%M:%S')
        disp.vehicle_number = data.get('vehicleNumber', disp.vehicle_number)
        disp.destination = data.get('destination', disp.destination)
        disp.scrap_type = data.get('scrapType', disp.scrap_type)
        if 'weight' in data and 'rate' in data:
            disp.weight = float(data['weight'])
            disp.rate = float(data['rate'])
            disp.total_amount = disp.weight * disp.rate
        disp.status = data.get('status', disp.status)
        db.session.commit()
        return jsonify({"message": "Dispatch updated"})
    if request.method == 'DELETE':
        db.session.delete(disp)
        db.session.commit()
        return jsonify({"message": "Dispatch deleted"})

# Reports Generation
@app.route('/api/reports/individual', methods=['GET'])
def individual_report():
    person_type = request.args.get('type')
    name = request.args.get('name', 'ALL')
    if not person_type:
        return "Missing parameters", 400
    is_all = name == 'ALL' or name.strip() == ''
    html = "<html><head><title>Report Generator</title>"
    html += "<style>body{font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding:40px; color:#1e293b; line-height:1.6;} table{width:100%; border-collapse:collapse; margin-bottom:40px;} th,td{border:1px solid #e2e8f0; padding:12px; text-align:left;} th{background-color:#f8fafc;} h1{color:#0f172a; border-bottom:2px solid #3b82f6; padding-bottom:10px;}</style>"
    html += "</head><body>"
    safe_type = escape(person_type)
    safe_name = escape(name)
    html += f"<h1>Solairani - {safe_type} Report</h1>"
    entity_display = "All Records" if is_all else safe_name
    html += f"<p><strong>Entity:</strong> {entity_display}<br><strong>Generated:</strong> {datetime.now().strftime('%d %b %Y, %H:%M:%S')}</p>"
    if person_type == 'Employee':
        if is_all:
            records = Attendance.query.order_by(Attendance.date.desc()).all()
            html += "<h2>All Attendance Records</h2><table><tr><th>Date</th><th>Employee</th><th>Status</th><th>Check In</th><th>Check Out</th></tr>"
            for r in records:
                emp = Employee.query.get(r.employee_id)
                html += f"<tr><td>{r.date}</td><td>{emp.name if emp else 'Unknown'}</td><td>{r.status}</td><td>{r.check_in or '-'}</td><td>{r.check_out or '-'}</td></tr>"
        else:
            emp = Employee.query.filter(Employee.name.ilike(f"%{name}%")).first()
            if not emp:
                html += "<p>Employee not found.</p>"
            else:
                records = Attendance.query.filter_by(employee_id=emp.id).order_by(Attendance.date.desc()).all()
                html += "<h2>Attendance Records</h2><table><tr><th>Date</th><th>Status</th><th>Check In</th><th>Check Out</th></tr>"
                for r in records:
                    html += f"<tr><td>{r.date}</td><td>{r.status}</td><td>{r.check_in or '-'}</td><td>{r.check_out or '-'}</td></tr>"
        html += "</table>"
    elif person_type == 'Businessman':
        records = BusinessmanEntry.query.order_by(BusinessmanEntry.date.desc()).all() if is_all else BusinessmanEntry.query.filter(BusinessmanEntry.businessman_name.ilike(f"%{name}%")).all()
        html += "<h2>Businessman Entries</h2><table><tr><th>Date</th><th>Name</th><th>Type</th><th>Amount</th><th>Payment</th></tr>"
        for r in records:
            html += f"<tr><td>{r.date}</td><td>{r.businessman_name}</td><td>{r.entry_type}</td><td>₹{r.amount}</td><td>{r.payment_mode}</td></tr>"
        html += "</table>"
    elif person_type == 'Labour':
        records = LabourFinance.query.order_by(LabourFinance.date.desc()).all() if is_all else LabourFinance.query.filter(LabourFinance.labour_name.ilike(f"%{name}%")).all()
        html += "<h2>Labour Finance</h2><table><tr><th>Date</th><th>Name</th><th>Type</th><th>Amount</th><th>Payment</th></tr>"
        for r in records:
            html += f"<tr><td>{r.date}</td><td>{r.labour_name}</td><td>{r.entry_type}</td><td>₹{r.amount}</td><td>{r.payment_mode}</td></tr>"
        html += "</table>"
    elif person_type == 'Loads':
        collections = ScrapCollection.query.order_by(ScrapCollection.recorded_at.desc()).all() if is_all else ScrapCollection.query.filter(ScrapCollection.vehicle_number.ilike(f"%{name}%")).all()
        dispatches = LoadDispatch.query.order_by(LoadDispatch.recorded_at.desc()).all() if is_all else LoadDispatch.query.filter(LoadDispatch.vehicle_number.ilike(f"%{name}%")).all()
        html += "<h2>Collections</h2><table><tr><th>Date</th><th>Vehicle</th><th>Type</th><th>Weight</th><th>Value</th></tr>"
        for c in collections:
            html += f"<tr><td>{c.recorded_at.strftime('%Y-%m-%d %H:%M')}</td><td>{c.vehicle_number}</td><td>{c.scrap_type}</td><td>{c.weight}kg</td><td>₹{c.total_value}</td></tr>"
        html += "</table>"
        html += "<h2>Dispatches</h2><table><tr><th>Date</th><th>Vehicle</th><th>Destination</th><th>Weight</th><th>Amount</th><th>Status</th></tr>"
        for d in dispatches:
            html += f"<tr><td>{d.recorded_at.strftime('%Y-%m-%d %H:%M')}</td><td>{d.vehicle_number}</td><td>{d.destination}</td><td>{d.weight}kg</td><td>₹{d.total_amount}</td><td>{d.status}</td></tr>"
        html += "</table>"
    html += "<script>window.onload = function() { window.print(); }</script>"
    html += "</body></html>"
    return html

# Dashboard Stats Route
@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    todays_date = datetime.utcnow().date()
    total_income = db.session.query(db.func.sum(Income.total_amount)).filter(Income.date == todays_date).scalar() or 0
    total_expense = db.session.query(db.func.sum(Expense.amount)).filter(Expense.date == todays_date).scalar() or 0
    scraps_collected = db.session.query(db.func.sum(ScrapCollection.weight)).filter(db.func.date(ScrapCollection.recorded_at) == todays_date).scalar() or 0
    scraps_dispatched = db.session.query(db.func.sum(LoadDispatch.weight)).filter(db.func.date(LoadDispatch.recorded_at) == todays_date).scalar() or 0
    recent_incomes = Income.query.order_by(Income.date.desc()).limit(5).all()
    recent_expenses = Expense.query.order_by(Expense.date.desc()).limit(5).all()
    absent_today = Attendance.query.filter_by(date=todays_date, status='Absent').count()
    return jsonify({"todayIncome": total_income, "todayExpense": total_expense, "todayProfit": total_income - total_expense, "todayCollectionKg": scraps_collected, "todayDispatchKg": scraps_dispatched, "absentToday": absent_today, "recentIncomes": [{'id': i.id, 'scrapType': i.scrap_type, 'amount': i.total_amount, 'date': str(i.date)} for i in recent_incomes], "recentExpenses": [{'id': e.id, 'category': e.category, 'amount': e.amount, 'date': str(e.date)} for e in recent_expenses]})

@app.route('/api/reports/email', methods=['POST'])
def email_report():
    raw_token = request.headers.get('Authorization', '').replace('Bearer ', '')
    if not raw_token:
        return jsonify({"error": "No token provided"}), 401
    token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
    user = User.query.filter_by(auth_token=token_hash).first()
    if not user:
        return jsonify({"error": "Invalid token"}), 401

    data = request.json
    person_type = data.get('type')
    name = data.get('name', 'ALL')
    
    if not person_type:
        return jsonify({"error": "Missing person type"}), 400

    is_all = name == 'ALL' or name.strip() == ''
    
    # Generate identical HTML
    html = "<html><head><title>Report</title>"
    html += "<style>body{font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding:20px; color:#1e293b; line-height:1.6;} table{width:100%; border-collapse:collapse; margin-bottom:40px;} th,td{border:1px solid #e2e8f0; padding:12px; text-align:left;} th{background-color:#f8fafc;} h1{color:#0f172a; border-bottom:2px solid #3b82f6; padding-bottom:10px;}</style>"
    html += "</head><body>"
    safe_type = escape(person_type)
    safe_name = escape(name)
    html += f"<h1>Solairani - {safe_type} Report</h1>"
    entity_display = "All Records" if is_all else safe_name
    html += f"<p><strong>Entity:</strong> {entity_display}<br><strong>Generated:</strong> {datetime.now().strftime('%d %b %Y, %H:%M:%S')}</p>"
    
    if person_type == 'Employee':
        if is_all:
            records = Attendance.query.order_by(Attendance.date.desc()).all()
            html += "<h2>All Attendance Records</h2><table><tr><th>Date</th><th>Employee</th><th>Status</th><th>Check In</th><th>Check Out</th></tr>"
            for r in records:
                emp = Employee.query.get(r.employee_id)
                html += f"<tr><td>{r.date}</td><td>{emp.name if emp else 'Unknown'}</td><td>{r.status}</td><td>{r.check_in or '-'}</td><td>{r.check_out or '-'}</td></tr>"
        else:
            emp = Employee.query.filter(Employee.name.ilike(f"%{name}%")).first()
            if not emp:
                html += "<p>Employee not found.</p>"
            else:
                records = Attendance.query.filter_by(employee_id=emp.id).order_by(Attendance.date.desc()).all()
                html += "<h2>Attendance Records</h2><table><tr><th>Date</th><th>Status</th><th>Check In</th><th>Check Out</th></tr>"
                for r in records:
                    html += f"<tr><td>{r.date}</td><td>{r.status}</td><td>{r.check_in or '-'}</td><td>{r.check_out or '-'}</td></tr>"
        html += "</table>"
    elif person_type == 'Businessman':
        records = BusinessmanEntry.query.order_by(BusinessmanEntry.date.desc()).all() if is_all else BusinessmanEntry.query.filter(BusinessmanEntry.businessman_name.ilike(f"%{name}%")).all()
        html += "<h2>Businessman Entries</h2><table><tr><th>Date</th><th>Name</th><th>Type</th><th>Amount</th><th>Payment</th></tr>"
        for r in records:
            html += f"<tr><td>{r.date}</td><td>{r.businessman_name}</td><td>{r.entry_type}</td><td>₹{r.amount}</td><td>{r.payment_mode}</td></tr>"
        html += "</table>"
    elif person_type == 'Labour':
        records = LabourFinance.query.order_by(LabourFinance.date.desc()).all() if is_all else LabourFinance.query.filter(LabourFinance.labour_name.ilike(f"%{name}%")).all()
        html += "<h2>Labour Finance</h2><table><tr><th>Date</th><th>Name</th><th>Type</th><th>Amount</th><th>Payment</th></tr>"
        for r in records:
            html += f"<tr><td>{r.date}</td><td>{r.labour_name}</td><td>{r.entry_type}</td><td>₹{r.amount}</td><td>{r.payment_mode}</td></tr>"
        html += "</table>"
    elif person_type == 'Loads':
        collections = ScrapCollection.query.order_by(ScrapCollection.recorded_at.desc()).all() if is_all else ScrapCollection.query.filter(ScrapCollection.vehicle_number.ilike(f"%{name}%")).all()
        dispatches = LoadDispatch.query.order_by(LoadDispatch.recorded_at.desc()).all() if is_all else LoadDispatch.query.filter(LoadDispatch.vehicle_number.ilike(f"%{name}%")).all()
        html += "<h2>Collections</h2><table><tr><th>Date</th><th>Vehicle</th><th>Type</th><th>Weight</th><th>Value</th></tr>"
        for c in collections:
            html += f"<tr><td>{c.recorded_at.strftime('%Y-%m-%d %H:%M')}</td><td>{c.vehicle_number}</td><td>{c.scrap_type}</td><td>{c.weight}kg</td><td>₹{c.total_value}</td></tr>"
        html += "</table>"
        html += "<h2>Dispatches</h2><table><tr><th>Date</th><th>Vehicle</th><th>Destination</th><th>Weight</th><th>Amount</th><th>Status</th></tr>"
        for d in dispatches:
            html += f"<tr><td>{d.recorded_at.strftime('%Y-%m-%d %H:%M')}</td><td>{d.vehicle_number}</td><td>{d.destination}</td><td>{d.weight}kg</td><td>₹{d.total_amount}</td><td>{d.status}</td></tr>"
        html += "</table>"
    
    html += "</body></html>"
    
    # Send email
    smtp_user = os.environ.get('MAIL_USERNAME')
    smtp_pass = os.environ.get('MAIL_PASSWORD')
    
    if not smtp_user or not smtp_pass:
        print("MAIL_USERNAME or MAIL_PASSWORD not set. Report generated but not emailed.")
        print("Set up a Gmail App Password to properly enable this feature.")
        return jsonify({"message": "Report generated (Simulated email send. Provide MAIL_USERNAME in env to actually send).", "simulated": True})
        
    try:
        smtp_user_str = str(smtp_user)
        smtp_pass_str = str(smtp_pass)
        
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"Solairani {person_type} Report"
        msg["From"] = smtp_user_str
        msg["To"] = user.email
        
        part = MIMEText(html, "html")
        msg.attach(part)
        
        server = smtplib.SMTP_SSL('smtp.gmail.com', 465)
        server.login(smtp_user_str, smtp_pass_str)
        server.sendmail(smtp_user_str, user.email, msg.as_string())
        server.quit()
        
        return jsonify({"message": f"Report securely emailed to {user.email}"})
    except Exception as e:
        print(f"Failed to send email: {e}")
        return jsonify({"error": "Failed to send email. Check backend logs and credentials."}), 500

# ─── Create tables & run ─────────────────────────────────────────────────────
try:
    with app.app_context():
        db.create_all()
except Exception as e:
    print(f"Warning: Could not create tables: {e}")

if __name__ == '__main__':

    port = int(os.environ.get("PORT", 5000))

    app.run(host="0.0.0.0", port=port)
