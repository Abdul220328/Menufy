-- Menufy database schema and sample data

CREATE TABLE restaurant (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE dining_table (
    id SERIAL PRIMARY KEY,
    restaurant_id INT NOT NULL REFERENCES restaurant(id),
    table_number INT NOT NULL
);

CREATE TABLE category (
    id SERIAL PRIMARY KEY,
    restaurant_id INT NOT NULL REFERENCES restaurant(id),
    name VARCHAR(100) NOT NULL
);

CREATE TABLE dish (
    id SERIAL PRIMARY KEY,
    restaurant_id INT NOT NULL REFERENCES restaurant(id),
    category_id INT NOT NULL REFERENCES category(id),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price NUMERIC(8,2) NOT NULL,
    image_url VARCHAR(500),
    is_veg BOOLEAN NOT NULL DEFAULT TRUE,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    prep_time INT NOT NULL DEFAULT 15
);

-- Sample data
INSERT INTO restaurant (name) VALUES ('Spice Garden');

INSERT INTO dining_table (restaurant_id, table_number)
VALUES (1, 1), (1, 2);

INSERT INTO category (restaurant_id, name)
VALUES (1, 'Starters'), (1, 'Main Courses'), (1, 'Desserts');

INSERT INTO dish (restaurant_id, category_id, name, description, price, is_veg, prep_time)
VALUES
(1, 1, 'Paneer Tikka', 'Grilled cottage cheese marinated in spices', 220.00, TRUE, 15),
(1, 1, 'Chicken Tikka', 'Tandoori chicken pieces with mint chutney', 260.00, FALSE, 20),
(1, 2, 'Veg Biryani', 'Fragrant basmati rice with vegetables', 240.00, TRUE, 25),
(1, 2, 'Chicken Biryani', 'Dum biryani with tender chicken', 300.00, FALSE, 30),
(1, 3, 'Gulab Jamun', 'Two pieces, served warm', 90.00, TRUE, 5);

ALTER TABLE restaurant ADD COLUMN address VARCHAR(200);
ALTER TABLE restaurant ADD COLUMN cover_image_url VARCHAR(500);

UPDATE restaurant
SET name = 'The Glass Box',
    address = 'Kankarbagh Main Road, Patna',
    cover_image_url = '/restaurant.jpg'
WHERE id = 1;

SELECT * FROM restaurant;

ALTER TABLE dining_table
    ADD CONSTRAINT uq_table_number UNIQUE (restaurant_id, table_number);

INSERT INTO dining_table (restaurant_id, table_number)
SELECT 1, n FROM generate_series(3, 10) AS n;

SELECT * FROM dining_table ORDER BY table_number;

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    restaurant_id INT NOT NULL REFERENCES restaurant(id),
    dining_table_id INT NOT NULL REFERENCES dining_table(id),
    status VARCHAR(20) NOT NULL DEFAULT 'PLACED'
        CHECK (status IN ('PLACED','CONFIRMED','PREPARING','READY','SERVED','REJECTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_item (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id),
    dish_id INT NOT NULL REFERENCES dish(id),
    dish_name VARCHAR(100) NOT NULL,
    unit_price NUMERIC(8,2) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0)
);

INSERT INTO orders (restaurant_id, dining_table_id) VALUES (1, 1);

INSERT INTO order_item (order_id, dish_id, dish_name, unit_price, quantity)
VALUES (1, 1, 'Paneer Tikka', 220.00, 2);

SELECT o.id, o.status, i.dish_name, i.quantity, i.unit_price
FROM orders o
JOIN order_item i ON i.order_id = o.id;

UPDATE orders SET status = 'PREPAIRING' WHERE id = 1;
INSERT INTO order_item (order_id, dish_id, dish_name, unit_price, quantity)
VALUES (1, 1, 'Paneer Tikka', 220.00, 0);

DELETE FROM order_item;
DELETE FROM orders;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE staff_user (
    id SERIAL PRIMARY KEY,
    restaurant_id INT NOT NULL REFERENCES restaurant(id),
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('KITCHEN', 'ADMIN')),
    active BOOLEAN NOT NULL DEFAULT TRUE
);



SELECT id, username, role, left(password_hash, 7) AS hash_start,
       length(password_hash) AS hash_length
FROM staff_user;

ALTER TABLE restaurant ADD COLUMN slug VARCHAR(60);

UPDATE restaurant SET slug = 'the-glass-box' WHERE id = 1;

ALTER TABLE restaurant
    ALTER COLUMN slug SET NOT NULL,
    ADD CONSTRAINT uq_restaurant_slug UNIQUE (slug),
    ADD CONSTRAINT ck_restaurant_slug
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

SELECT id, name, slug FROM restaurant;