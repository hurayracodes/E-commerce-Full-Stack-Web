// src/hooks/useBestSellers.js  (NAYI file)
// Server se best sellers lata hai: GET /api/products/best-sellers. Ek hi dafa fetch hota hai (cache).
import { useEffect, useState } from "react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
let cache = null; // { time, data }

export default function useBestSellers(limit = 8) {
  const [data, setData] = useState(cache?.data || []);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache && Date.now() - cache.time < 60_000) return;
    let off = false;
    axios
      .get(`${BASE_URL}/api/products/best-sellers`, { params: { limit } })
      .then((r) => {
        const d = Array.isArray(r.data) ? r.data : [];
        cache = { time: Date.now(), data: d };
        if (!off) setData(d);
      })
      .catch(() => {})
      .finally(() => !off && setLoading(false));
    return () => {
      off = true;
    };
  }, [limit]);

  return { bestSellers: data, loading };
}