import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

const Blogs = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await API.get("/blogs");
        setBlogs(res.data.blogs || []);
      } catch {
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-800">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-semibold mb-10">Blogs</h1>

        {loading ? (
          <p className="text-gray-500">Loading blogs...</p>
        ) : blogs.length === 0 ? (
          <p className="text-gray-500">No blogs available.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <article
                key={blog._id}
                className="border rounded-lg overflow-hidden bg-white"
              >
                {blog.image?.url && (
                  <img
                    src={blog.image.url}
                    alt={blog.title}
                    className="w-full h-48 object-cover"
                  />
                )}

                <div className="p-5">
                  <p className="text-xs text-pink-500 mb-2">
                    {blog.tags?.[0] || "Blog"}
                  </p>
                  <h2 className="font-semibold text-lg mb-2">{blog.title}</h2>
                  <p className="text-sm text-gray-600 mb-4">
                    {blog.excerpt}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/blog/${blog.slug}`)}
                    className="text-pink-500 text-sm font-medium"
                  >
                    Read more
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Blogs;
