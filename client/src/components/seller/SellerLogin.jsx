import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import useAppContext from "../../context/useAppContext";

const SellerLogin = () => {
  const { isSeller, setIsSeller, navigate, axios } = useAppContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault();

      const { data } = await axios.post("/api/seller/login", {
        email,
        password,
      });

      if (data.success) {
        setIsSeller(true);
        navigate("/seller");
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (isSeller) {
      navigate("/seller");
    }
  }, [isSeller]);

  return (
    !isSeller && (
      <form
        onSubmit={onSubmitHandler}
        className="min-h-screen flex flex-items text-sm text-gray-600"
      >
        <div
          className="flex flex-col gap-5 m-auto items-start p-8 py-12 
        min-w-80 sm:min-w-88 rounded-lg shadow-xl border border-gray-200"
        >
          <p className="text-2lx font-medium m-auto">
            <span className="text-primary">Seller</span>
            <span> Login</span>
          </p>
          <div className="w-full">
            <p>Email</p>
            <input
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
              type="email"
              placeholder="Enter your email..."
              required
            />
          </div>
          <div className="w-full">
            <p>Password</p>
            <input
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
              type="password"
              placeholder="Enter your password..."
              required
            />
          </div>
          <button className="bg-primary text-white w-full py-2 rounded-md cursor-pointer">
            Login
          </button>
        </div>
      </form>
    )
  );
};

export default SellerLogin;
