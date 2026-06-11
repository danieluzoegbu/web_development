DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS foods;

CREATE TABLE foods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(50) DEFAULT 'Main Meal',
    available TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    address VARCHAR(255) NOT NULL,
    note TEXT,
    total_price DECIMAL(10,2) NOT NULL,
    status ENUM('Pending', 'Preparing', 'Out for Delivery', 'Completed', 'Cancelled') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    food_id INT NOT NULL,
    quantity INT NOT NULL,
    item_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (food_id) REFERENCES foods(id) ON DELETE CASCADE
);

INSERT INTO foods (name, description, price, category, available) VALUES
('Jollof Rice with Chicken', 'Spicy rice served with chicken. Affordable student portion.', 2500.00, 'African Meal', 1),
('Fried Rice with Chicken', 'Rice mixed with vegetables and served with chicken.', 2700.00, 'African Meal', 1),
('Plantain and Egg Sauce', 'Fried plantain served with egg and tomato sauce.', 1800.00, 'Quick Meal', 1),
('Beans Porridge', 'Soft cooked beans with palm oil and spices.', 2000.00, 'African Meal', 1),
('Chicken Stew and Rice', 'White rice served with Nigerian-style chicken stew.', 2400.00, 'African Meal', 1),
('Student Combo Pack', 'Rice, chicken, plantain, and drink for students.', 3200.00, 'Combo', 1);
