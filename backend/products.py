from mysql_connection import get_sql_connection

def get_all_products(connection):
   

    cursor = connection.cursor()
    query="SELECT product.product_id, product.name, product.uom_id, product.price_per_unit, uom.uom_name FROM product inner join uom on product.uom_id=uom.uom_id;"

    cursor.execute(query)

    response=[]

    for (PRODUCT_ID, NAME, UOM_ID, PRICE_PER_UNIT,UOM_NAME) in cursor:
     response.append({'product_id':PRODUCT_ID,'name': NAME,'uom_id' :UOM_ID, 'price_per_unit':PRICE_PER_UNIT,'uom_name':UOM_NAME})

    

    return response
def insert_new_product(connection, product):
    cursor = connection.cursor()
    query = ("insert into product (NAME, UOM_ID, PRICE_PER_UNIT) values (%s, %s, %s)")
    data = (product['product_name'], product['uom_id'], product['price_per_unit'])
    cursor.execute(query, data)
    connection.commit()
    return cursor.lastrowid

def delete_product(connection,product_id):
   cursor=connection.cursor()
   query=("delete from product where product_id="+str(product_id))
   cursor.execute(query)
   connection.commit()

if __name__=='__main__':
    connection = get_sql_connection()
    print(delete_product(connection,
       '7'
    ))