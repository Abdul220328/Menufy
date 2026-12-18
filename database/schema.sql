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