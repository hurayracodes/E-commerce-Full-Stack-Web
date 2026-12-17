import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Layers, Loader2, Plus, Trash2 } from "lucide-react";
import { BASE_URL, errMsg } from "../utils/Helpers";

function AdminCollections() {
  const [collections, setCollections] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const loadCollections = useCallback(async () => {
    try {
      const { data } = await axios.get(`${BASE_URL}/api/collections`);
      setCollections(data);
      setError("");
    } catch (err) {
      setError(errMsg(err, "Collections load nahi ho sake."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  const createCollection = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { data } = await axios.post(`${BASE_URL}/api/collections`, {
        name: name.trim(),
      });
      setCollections((current) => [data, ...current]);
      setName("");
    } catch (err) {
      setError(errMsg(err, "Collection create nahi ho saki."));
    } finally {
      setSaving(false);
    }
  };

  const deleteCollection = async (collection) => {
    setBusyId(collection._id);
    setError("");
    try {
      await axios.delete(`${BASE_URL}/api/collections/${collection._id}`);
      setCollections((current) =>
        current.filter((item) => item._id !== collection._id),
      );
    } catch (err) {
      setError(errMsg(err, "Collection delete nahi ho saki."));
    } finally {
      setBusyId("");
    }
  };

  const fieldClass =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8a0d00]";

  return (
    <main className="min-h-screen bg-white px-4 py-8 text-neutral-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <div className="flex items-center gap-3">
            <Layers className="h-7 w-7 text-[#8a0d00]" />
            <h1 className="text-3xl font-black">Collections</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Create and manage your product collections.
          </p>
        </header>

        <form
          onSubmit={createCollection}
          className="rounded-2xl bg-[#0a0a0a] p-5 text-white sm:p-6"
        >
          <h2 className="mb-4 text-lg font-black">Create collection</h2>
          <label className="block space-y-2 text-sm font-semibold">
            Collection name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={80}
              className={fieldClass}
              placeholder="e.g. Summer collection"
            />
          </label>
          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-red-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#8a0d00] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Create collection
          </button>
        </form>

        <section className="mt-8">
          <h2 className="mb-3 text-lg font-black">Existing collections</h2>
          {loading && (
            <p className="py-8 text-center text-sm text-neutral-500">
              Loading collections…
            </p>
          )}
          {!loading && !error && !collections.length && (
            <p className="py-8 text-center text-sm text-neutral-500">
              No collections yet.
            </p>
          )}
          <div className="space-y-3">
            {collections.map((collection) => (
              <article
                key={collection._id}
                className="flex items-center justify-between gap-4 rounded-xl bg-[#0a0a0a] p-4 text-white"
              >
                <p className="font-bold">{collection.name}</p>
                <button
                  type="button"
                  disabled={busyId === collection._id}
                  onClick={() => deleteCollection(collection)}
                  aria-label={`Delete ${collection.name}`}
                  className="rounded-lg p-2 text-red-300 transition-colors hover:bg-white/10 disabled:opacity-50"
                >
                  {busyId === collection._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default AdminCollections;
