import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await API.get(`/blogs/slug/${slug}`);
        setBlog(res.data.blog);
      } catch {
        setBlog(null);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [slug]);

  return (
    <div className="min-h-screen bg-white text-gray-800">
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-16">
        <button
          type="button"
          onClick={() => navigate("/blogs")}
          className="text-pink-500 text-sm mb-8"
        >
          Back to blogs
        </button>

        {loading ? (
          <p className="text-gray-500">Loading blog...</p>
        ) : !blog ? (
          <p className="text-gray-500">Blog not found.</p>
        ) : (
          <article>
            {blog.image?.url && (
              <img
                src={blog.image.url}
                alt={blog.title}
                className="w-full max-h-[420px] object-cover rounded-lg mb-8"
              />
            )}

            <p className="text-sm text-pink-500 mb-3">
              {blog.tags?.join(", ") || "Blog"}
            </p>
            <h1 className="text-3xl font-semibold mb-4">{blog.title}</h1>
            {blog.excerpt && (
              <p className="text-lg text-gray-600 mb-8">{blog.excerpt}</p>
            )}
            <div className="prose max-w-none whitespace-pre-line">
              {blog.content}
            </div>
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default BlogDetail;
