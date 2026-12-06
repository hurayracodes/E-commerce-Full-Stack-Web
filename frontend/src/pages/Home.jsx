import Hero from "../components/HomeUi/Hero";
import CategoryTiles from "../components/HomeUi/CategoryTiles";
import DealsSection from "../components/HomeUi/DealsSection";
import NewArrivals from "../components/HomeUi/NewArrivals";
import TrustStrip from "../components/HomeUi/TrustStrip";

function Home() {
  return (
    <div>
      <Hero />
      <CategoryTiles />
      <DealsSection />
      <NewArrivals />
      <TrustStrip />
    </div>
  );
}

export default Home;