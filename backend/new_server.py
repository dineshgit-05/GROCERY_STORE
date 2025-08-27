from flask import Flask, json, request, jsonify, render_template
from flask_cors import CORS
import products
import order_dao
from mysql_connection import get_sql_connection

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return render_template('home.html')

@app.route('/orders')
def orders():
    return render_template('order-list.html')

@app.route('/products')
def products_page():
    return render_template('manage-product.html')

@app.route('/getProducts', methods=['GET'])
def get_products():
    connection = get_sql_connection()
    products_list = products.get_all_products(connection)
    return jsonify(products_list)

@app.route('/addProduct', methods=['POST'])
def add_product():
    connection = get_sql_connection()
    data = request.get_json(force=True)
    product_id = products.insert_new_product(connection, data)
    return jsonify({'success': True, 'product_id': product_id})

@app.route('/deleteProduct', methods=['POST'])
def delete_product():
    connection = get_sql_connection()
    data = request.get_json(force=True)
    product_id = data.get('product_id')
    if product_id is None:
        return jsonify({'success': False, 'error': 'product_id is required'}), 400
    try:
        product_id = int(product_id)
    except (ValueError, TypeError):
        return jsonify({'success': False, 'error': 'Invalid product_id'}), 400
    products.delete_product(connection, product_id)
    return jsonify({'success': True})

@app.route('/insertorder', methods=['POST'])
def insert_order():
    try:
        connection = get_sql_connection()
        request_payload = json.loads(request.form['data'])
        order_id = order_dao.insert_order(connection, request_payload)
        response = jsonify({'success': True, 'order_id': order_id})
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response
    except Exception as e:
        print(f"Error inserting order: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/getUoms', methods=['GET'])
def get_uoms():
    connection = get_sql_connection()
    cursor = connection.cursor()
    cursor.execute('SELECT uom_id, uom_name FROM uom')
    uoms = [{'uom_id': row[0], 'uom_name': row[1]} for row in cursor.fetchall()]
    return jsonify(uoms)

@app.route('/getOrders', methods=['GET'])
def get_orders():
    try:
        connection = get_sql_connection()
        cursor = connection.cursor()
        cursor.execute('SELECT order_id, customer_name, date, total FROM orders ORDER BY date DESC')
        orders = []
        for row in cursor.fetchall():
            orders.append({
                'order_id': row[0],
                'customer_name': row[1],
                'date': row[2].strftime('%Y-%m-%d %H:%M:%S') if row[2] else '',
                'total': row[3]
            })
        return jsonify(orders)
    except Exception as e:
        print(f"Error getting orders: {str(e)}")
        return jsonify([])



@app.route('/getOrderDetails/<int:order_id>', methods=['GET'])
def get_order_details(order_id):
    
    connection = get_sql_connection()
    cursor = connection.cursor()
    print(f"Getting details for order ID: {order_id}")
       
   # First check if order_details has data for this order
    cursor.execute("SELECT * FROM order_details WHERE order_id = %s", (order_id,))
    raw_details = cursor.fetchall()
    print(f"Raw order_details: {raw_details}")
        
    cursor.execute('''
    SELECT p.PRODUCT_ID, od.QUANTITY, od.TOTAL_PRICE, p.PRICE_PER_UNIT
        FROM order_details od , product p
        WHERE od.product_id = p.product_id AND od.order_id = %s
    ''', (order_id,))
   
    details = []
    rows = cursor.fetchall()
    print(f"Found {len(rows)} detail rows")
    for row in rows:
        details.append({
            'PRODUCT_ID': int(row[0]),
            'quantity': float(row[1]),
            'total_price': float(row[2]),
            'unit_price': float(row[3])
        })
    print(f"Returning details: {details}")
    return jsonify(details)
  
    return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5002, debug=True)