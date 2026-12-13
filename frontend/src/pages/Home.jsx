import Hero from "../components/HomeUi/Hero";
import DealsSection from "../components/HomeUi/DealsSection";
import NewArrivals from "../components/HomeUi/NewArrivals";
function Home() {
  return (
    <div>
      <Hero />
      <DealsSection />
      <NewArrivals />
    </div>
  );
}

export default Home;