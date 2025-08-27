


from datetime import datetime

from mysql_connection import get_sql_connection


def insert_order(connection,order):
    cursor=connection.cursor()
    order_query=("INSERT INTO orders"
                 "(CUSTOMER_NAME, DATE, TOTAL)"
                 "VALUES (%s, %s, %s)")
    order_data=(order['CUSTOMER_NAME'],order['DATETIME'],order['TOTAL'])

    cursor.execute(order_query, order_data)
    order_id=cursor.lastrowid

    order_detail_query = ("INSERT INTO order_details"
                          "( ORDER_ID, PRODUCT_ID, QUANTITY, TOTAL_PRICE)"
                          "VALUES ( %s, %s, %s, %s)")
    order_details_data = []

    for order_detail_record in order['order_details']:
        order_details_data.append([
            order_id,
            
            int(order_detail_record['PRODUCT_ID']),
            float(order_detail_record['QUANTITY']),
            float(order_detail_record['TOTAL_PRICE']),
        ])


    cursor.executemany(order_detail_query,order_details_data)



    connection.commit()
    return order_id

if __name__ == '__main__':
    connection = get_sql_connection()

    print(insert_order(connection, {
         'CUSTOMER_NAME': 'vasanth',
         'TOTAL': 500,
         'DATETIME': datetime.now(),
         'order_details': [
             {
                 'PRODUCT_ID': 1,
                 'QUANTITY': 2,
                 'TOTAL_PRICE': 50
             },
             {
                 'PRODUCT_ID': 3,
                 'QUANTITY': 1,
                 'TOTAL_PRICE': 30
             }
         ]
    }))