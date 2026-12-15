function DishCard({ name, description, price }) {
  return (
    <div>
      <h3>{name}</h3>
      <p>{description}</p>
      <p>₹{price}</p>
    </div>
  );
}

const dishes = [
  { id: 1, name: "Paneer Tikka", description: "Grilled cottage cheese marinated in spices", price: 220 },
  { id: 2, name: "Chicken Biryani", description: "Dum biryani with tender chicken", price: 300 },
  { id: 3, name: "Gulab Jamun", description: "Two pieces, served warm", price: 90 },
];

function App() {
  return (
    <div>
      <h1>Menufy</h1>
      {dishes.map((dish) => (
        <DishCard
          key={dish.id}
          name={dish.name}
          description={dish.description}
          price={dish.price}
        />
      ))}
    </div>
  );
}

export default App;