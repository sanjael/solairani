from flask import request, jsonify
from app import app, db
from models import Employee, Attendance, Income, Expense, ScrapCollection, LoadDispatch
from datetime import datetime

# Employee Routes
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

@app.route('/api/employees/<int:id>', methods=['DELETE'])
def delete_employee(id):
    emp = Employee.query.get_or_404(id)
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
        return jsonify([{
            'id': i.id, 'date': str(i.date), 'scrapType': i.scrap_type,
            'weight': i.weight, 'rate': i.rate, 'totalAmount': i.total_amount,
            'customerName': i.customer_name, 'paymentMode': i.payment_mode
        } for i in incomes])

# Finance Routes - Expense
@app.route('/api/finance/expense', methods=['GET', 'POST'])
def handle_expense():
    if request.method == 'POST':
        data = request.json
        exp = Expense(
            date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
            category=data['category'],
            amount=float(data['amount']),
            payment_mode=data['paymentMode'],
            description=data.get('description'),
            bill_number=data.get('billNumber')
        )
        db.session.add(exp)
        db.session.commit()
        return jsonify({"message": "Expense added"}), 201
    else:
        expenses = Expense.query.order_by(Expense.date.desc()).all()
        return jsonify([{
            'id': e.id, 'date': str(e.date), 'category': e.category,
            'amount': e.amount, 'paymentMode': e.payment_mode,
            'description': e.description, 'billNumber': e.bill_number
        } for e in expenses])

# Load Collection Routes
@app.route('/api/loads/collection', methods=['GET', 'POST'])
def handle_collection():
    if request.method == 'POST':
        data = request.json
        # Handle datetime smoothly
        dt_str = data['datetime']
        dt_obj = datetime.strptime(dt_str, '%Y-%m-%dT%H:%M') if 'T' in dt_str else datetime.strptime(dt_str, '%Y-%m-%d %H:%M:%S')
        col = ScrapCollection(
            datetime=dt_obj,
            vehicle_number=data['vehicleNumber'],
            driver_name=data.get('driverName'),
            scrap_type=data['scrapType'],
            weight=float(data['weight']),
            rate=float(data['rate']),
            total_value=float(data['weight']) * float(data['rate']),
            customer_name=data.get('customerName')
        )
        db.session.add(col)
        db.session.commit()
        return jsonify({"message": "Collection added"}), 201
    else:
        cols = ScrapCollection.query.order_by(ScrapCollection.datetime.desc()).all()
        return jsonify([{
            'id': c.id, 'datetime': str(c.datetime), 'vehicleNumber': c.vehicle_number,
            'scrapType': c.scrap_type, 'weight': c.weight, 'rate': c.rate,
            'totalValue': c.total_value, 'customerName': c.customer_name
        } for c in cols])

# Load Dispatch Routes
@app.route('/api/loads/dispatch', methods=['GET', 'POST'])
def handle_dispatch():
    if request.method == 'POST':
        data = request.json
        dt_str = data['datetime']
        dt_obj = datetime.strptime(dt_str, '%Y-%m-%dT%H:%M') if 'T' in dt_str else datetime.strptime(dt_str, '%Y-%m-%d %H:%M:%S')
        disp = LoadDispatch(
            datetime=dt_obj,
            vehicle_number=data['vehicleNumber'],
            destination=data['destination'],
            scrap_type=data['scrapType'],
            weight=float(data['weight']),
            rate=float(data['rate']),
            total_amount=float(data['weight']) * float(data['rate']),
            status=data['status']
        )
        db.session.add(disp)
        db.session.commit()
        return jsonify({"message": "Dispatch added"}), 201
    else:
        disps = LoadDispatch.query.order_by(LoadDispatch.datetime.desc()).all()
        return jsonify([{
            'id': d.id, 'datetime': str(d.datetime), 'vehicleNumber': d.vehicle_number,
            'destination': d.destination, 'scrapType': d.scrap_type,
            'weight': d.weight, 'rate': d.rate, 'totalAmount': d.total_amount,
            'status': d.status
        } for d in disps])

# Dashboard Stats Route
@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    todays_date = datetime.utcnow().date()
    total_income = db.session.query(db.func.sum(Income.total_amount)).filter(Income.date == todays_date).scalar() or 0
    total_expense = db.session.query(db.func.sum(Expense.amount)).filter(Expense.date == todays_date).scalar() or 0
    scraps_collected = db.session.query(db.func.sum(ScrapCollection.weight)).filter(db.func.date(ScrapCollection.datetime) == todays_date).scalar() or 0
    scraps_dispatched = db.session.query(db.func.sum(LoadDispatch.weight)).filter(db.func.date(LoadDispatch.datetime) == todays_date).scalar() or 0
    
    return jsonify({
        "todayIncome": total_income,
        "todayExpense": total_expense,
        "todayProfit": total_income - total_expense,
        "todayCollectionKg": scraps_collected,
        "todayDispatchKg": scraps_dispatched,
    })
