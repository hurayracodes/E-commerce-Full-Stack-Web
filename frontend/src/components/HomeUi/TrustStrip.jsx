import { motion } from "motion/react";
import BoldOnHover from "../components/ui/bold-on-hover.jsx";

const KEYWORDS = ["Cash on delivery", "Free shipping", "Order tracking", "Discount"];

export default function TrustStrip() {
  return (
    <section className="bg-white px-4 py-12">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 sm:gap-6">
        {KEYWORDS.map((word) => (
          <motion.h2
            key={word}
            initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: false, amount: 0.6 }}
            transition={{ type: "spring", duration: 0.9, bounce: 0.2 }}
            className="text-center text-4xl italic leading-tight text-neutral-900 sm:text-6xl lg:text-7xl"
            style={{ fontFamily: "'Roboto Flex Variable', sans-serif" }}
          >
            <BoldOnHover text={word} />
          </motion.h2>
        ))}
      </div>
    </section>
  );
}