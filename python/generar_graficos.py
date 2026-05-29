
import pandas as pd
import pymysql
from graficos import graficar_lineas, graficar_barras, graficar_torta
from sqlalchemy import create_engine

# Configuración de la conexión a la base de datos

usuario = "root"
contrasena = ""
host = "localhost"
puerto = 3306
nombre_base_datos = "biblioteca"

engine = create_engine(f"mysql+pymysql://{usuario}:{contrasena}@{host}:{puerto}/{nombre_base_datos}")

query_libros = '''select genero, count(*) as total_libros from libros group by genero;'''
df_libros = pd.read_sql(query_libros, engine)
print(df_libros)
graficar_lineas(datos_agrupados=df_libros, columna_eje_x="genero", columna_eje_y="total_libros", titulo="Cantidad de libros por género", color_linea="#FF5722", nombre_archivo="libros_por_genero.png")

query_usuarios = '''select tipo_usuario, count(*) as total_usuarios from usuarios group by tipo_usuario;'''
df_usuarios = pd.read_sql(query_usuarios, engine)
print(df_usuarios)
graficar_torta(datos_agrupados=df_usuarios, columna_etiquetas="tipo_usuario", columna_valores="total_usuarios", titulo="Cantidad de usuarios por tipo", lista_colores=["#FF5722", "#4CAF50"], nombre_archivo="usuarios_por_tipo.png")

query_prestamos = '''select libro_id, count(*) as total_libros from prestamos group by libro_id;'''
df_prestamos = pd.read_sql(query_prestamos, engine)
print(df_prestamos)
graficar_barras(datos_agrupados=df_prestamos, columna_categorias="libro_id", columna_valores="total_libros", titulo="Cantidad de préstamos por libro", color_barras="#4CAF50", nombre_archivo="prestamos_por_libro.png")

print("Gráficos generados y guardados correctamente en la carpeta 'assets'.")