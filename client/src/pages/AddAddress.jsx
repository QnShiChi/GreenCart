import { toast } from "react-toastify";
import { useState, useEffect } from "react";
import { assets } from "../assets/assets";
import InputField from "../components/InputField";
import useAppContext from "../context/useAppContext";

const AddAddress = () => {
  const { user, axios, navigate } = useAppContext();

  const [address, setAddress] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddress((prevAddress) => {
      return {
        ...prevAddress,
        [name]: value,
      };
    });
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post("/api/address/add", {
        userId: user._id,
        address,
      });

      if (data.success) {
        toast.success(data.message);
        navigate("/cart");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/cart");
    }
  }, []);

  return (
    <div className="mt-16 pd-16">
      <p className="text-2xl md:text-3xl text-gray-500">
        Add Shipping <span className="font-semibold text-primary">Address</span>
      </p>
      <div className="flex flex-col-reverse md:flex-row justify-between mt-10">
        <div className="flex-1 max-w-md">
          <form onSubmit={onSubmitHandler} className="space-y-3 mt-6 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <InputField
                value={address.firstName}
                handleChange={handleChange}
                address={address}
                name="firstName"
                type="text"
                placeHolder="First Name"
              />

              <InputField
                value={address.lastName}
                handleChange={handleChange}
                address={address}
                name="lastName"
                type="text"
                placeHolder="Last Name"
              />
            </div>

            <InputField
              value={address.email}
              handleChange={handleChange}
              address={address}
              name="email"
              type="email"
              placeHolder="Email address"
            />

            <InputField
              value={address.street}
              handleChange={handleChange}
              address={address}
              name="street"
              type="text"
              placeHolder="Street"
            />

            <div className="grid grid-cols-2 gap-4">
              <InputField
                value={address.city}
                handleChange={handleChange}
                address={address}
                name="city"
                type="text"
                placeHolder="City"
              />
              <InputField
                value={address.state}
                handleChange={handleChange}
                address={address}
                name="state"
                type="text"
                placeHolder="State"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <InputField
                value={address.zipcode}
                handleChange={handleChange}
                address={address}
                name="zipcode"
                type="number"
                placeHolder="Zip code"
              />
              <InputField
                value={address.country}
                handleChange={handleChange}
                address={address}
                name="country"
                type="text"
                placeHolder="Country"
              />
            </div>

            <InputField
              value={address.phone}
              handleChange={handleChange}
              address={address}
              name="phone"
              type="text"
              placeHolder="Phone"
            />

            <button
              className="w-full mt-6 bg-primary text-white py-3 hover:bg-primary-dull
            transition cursor-pointer uppercase"
            >
              Save address
            </button>
          </form>
        </div>
        <img
          className="md:mr-16 mb-16 md:mt-0"
          src={assets.add_address_image}
          alt="Add address"
        />
      </div>
    </div>
  );
};

export default AddAddress;
