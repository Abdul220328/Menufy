import { useState, useEffect } from "react";

function DishCard({ name, description, price, isVeg, isAvailable }) {
  return (
    <div>
      <h3>
        {name} ({isVeg ? "Veg" : "Non-veg"})
      </h3>
      <p>{description}</p>
      <p>₹{price}</p>
      {!isAvailable && <p>Currently unavailable</p>}
    </div>
  );
}

function App() {
  const [menu, setMenu] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/menu?restaurantId=1")
      .then((response) => response.json())
      .then((data) => setMenu(data));
  }, []);

  return (
    <div>
      <h1>Menufy</h1>
      {menu.map((category) => (
        <div key={category.id}>
          <h2>{category.name}</h2>
          {category.dishes.map((dish) => (
            <DishCard
              key={dish.id}
              name={dish.name}
              description={dish.description}
              price={dish.price}
              isVeg ={dish.isVeg}
              isAvailable ={dish.isAvailable}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default App;