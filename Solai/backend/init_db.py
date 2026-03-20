import pymysql

try:
    connection = pymysql.connect(
        host='localhost',
        user='root',
        password='san@2005'
    )
    cursor = connection.cursor()
    cursor.execute("CREATE DATABASE IF NOT EXISTS scrapeasy")
    print("Database 'scrapeasy' created successfully.")
except Exception as e:
    print(f"Error creating database: {e}")
finally:
    if 'connection' in locals() and connection.open:
        cursor.close()
        connection.close()
