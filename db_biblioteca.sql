-- ============================================================
-- BiblioSystem — Schema completo MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS biblioteca
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE biblioteca;

-- ── Cuentas del sistema (autenticación) ──────────────────
CREATE TABLE cuentas (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  username  VARCHAR(100) NOT NULL UNIQUE,
  password  VARCHAR(255) NOT NULL,
  full_name VARCHAR(200) NOT NULL,
  role      ENUM('admin', 'user') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Usuarios de la biblioteca ────────────────────────────
CREATE TABLE usuarios (
  id           VARCHAR(50) PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  apellido     VARCHAR(100) NOT NULL,
  telefono     VARCHAR(30)  NOT NULL,
  correo       VARCHAR(100) NOT NULL,
  tipo_usuario ENUM('student', 'teacher', 'external') NOT NULL DEFAULT 'student',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Libros ───────────────────────────────────────────────
CREATE TABLE libros (
  id          VARCHAR(50) PRIMARY KEY,
  titulo      VARCHAR(255) NOT NULL,
  autor       VARCHAR(200) NOT NULL,
  editorial   VARCHAR(200) NOT NULL,
  paginas     INT NOT NULL DEFAULT 0,
  estanteria  VARCHAR(50) NOT NULL,
  genero      VARCHAR(100) NOT NULL,
  disponible  TINYINT(1) NOT NULL DEFAULT 1,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Empleados ────────────────────────────────────────────
CREATE TABLE empleados (
  id         VARCHAR(50) PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  apellido   VARCHAR(100) NOT NULL,
  telefono   VARCHAR(30)  NOT NULL,
  correo     VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Préstamos ────────────────────────────────────────────
CREATE TABLE prestamos (
  id               VARCHAR(50) PRIMARY KEY,
  usuario_id       VARCHAR(50) NOT NULL,
  libro_id         VARCHAR(50) NOT NULL,
  tipo_usuario     VARCHAR(30) NOT NULL,
  fecha_prestamo   DATE NOT NULL,
  fecha_devolucion DATE NOT NULL,
  estado           ENUM('active', 'returned', 'overdue') NOT NULL DEFAULT 'active',
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (libro_id)   REFERENCES libros(id)   ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Reservas ─────────────────────────────────────────────
CREATE TABLE reservas (
  id              VARCHAR(50) PRIMARY KEY,
  libro_id        VARCHAR(50) NOT NULL,
  usuario_id      VARCHAR(50) NOT NULL,
  empleado_id     VARCHAR(50) NOT NULL,
  fecha_reserva   DATE NOT NULL,
  fecha_devolucion DATE NOT NULL,
  estado_usuario  ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (libro_id)    REFERENCES libros(id)    ON DELETE CASCADE,
  FOREIGN KEY (usuario_id)  REFERENCES usuarios(id)  ON DELETE CASCADE,
  FOREIGN KEY (empleado_id) REFERENCES empleados(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Seed: cuenta admin por defecto (password: admin123) ──
-- El hash bcrypt de 'admin123' se generará desde la app
-- INSERT INTO cuentas (username, password, full_name, role)
-- VALUES ('admin', '$2b$10$...', 'Administrador', 'admin');
