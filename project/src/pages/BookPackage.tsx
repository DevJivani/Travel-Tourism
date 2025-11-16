import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';

interface Package {
  _id: string;
  title: string;
  destination: string;
  price: number;
  duration: string;
  description: string;
  image: string;
}

export default function BookPackage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState<Package | null>(null);
  const [travelDate, setTravelDate] = useState('');
  const [numberOfPersons, setNumberOfPersons] = useState(1);

  useEffect(() => {
    const fetchPackage = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/packages/${id}`);
        const data = await response.json();
        setPkg(data);
      } catch (error) {
        console.error('Error fetching package:', error);
      }
    };
    fetchPackage();
  }, [id]);

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkg) return;

    const bookingData = {
      packageId: id,
      packageTitle: pkg.title,
      travelDate,
      numberOfPersons,
      totalPrice: pkg.price * numberOfPersons,
      userEmail: localStorage.getItem('email')
    };

    navigate('/credit-card-payment', { state: { bookingData } });
  };

  if (!pkg) return <div>Loading...</div>;

  const totalPrice = pkg.price * numberOfPersons;

  return (
    <motion.div className="max-w-4xl mx-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <img src={pkg.image} alt={pkg.title} className="w-full h-64 object-cover" />
        <div className="p-6">
          <h1 className="text-2xl font-bold">{pkg.title}</h1>
          <p className="text-gray-600">{pkg.destination} - {pkg.duration}</p>
          <p className="text-blue-600 font-bold mt-2">Price per person: ${pkg.price}</p>
          <p className="mt-4">{pkg.description}</p>

          <form onSubmit={handleBooking} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Travel Date</label>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full p-3 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Number of Persons</label>
              <input
                type="number"
                min="1"
                value={numberOfPersons}
                onChange={(e) => setNumberOfPersons(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full p-3 border rounded-lg"
                required
              />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-lg font-semibold text-gray-800">Total Price: <span className="text-blue-600">${totalPrice}</span></p>
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700">
              Proceed to Payment
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}