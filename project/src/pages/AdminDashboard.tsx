import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Package, DollarSign, Hotel, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

// Table styling classes
const tableClasses = "min-w-full divide-y divide-gray-700/30";
const thClasses = "px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider";
const tdClasses = "px-6 py-4 whitespace-nowrap text-sm text-gray-300";
const deleteButtonClasses = "text-red-500 hover:text-red-700 focus:outline-none transition-colors duration-300";

interface DashboardData {
  totalUsers: number;
  totalHotelOwners: number;
  totalPackages: number;
  totalBookings: number;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface HotelOwner extends User {
  hotelName: string;
  hotelLocation: string;
}

interface Package {
  _id: string;
  title: string;
  destination: string;
  price: number;
  duration: string;
  createdBy: HotelOwner;
}

interface Booking {
  _id: string;
  packageId: Package;
  userId: User;
  travelDate: string;
  numberOfPersons: number;
}

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemType: string;
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData>({
    totalUsers: 0,
    totalHotelOwners: 0,
    totalPackages: 0,
    totalBookings: 0,
  });
  const [users, setUsers] = useState<User[]>([]);
  const [hotelOwners, setHotelOwners] = useState<HotelOwner[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeView, setActiveView] = useState<'dashboard' | 'users' | 'hotelOwners' | 'packages' | 'bookings'>('dashboard');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; type: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.error('No token found');
          return;
        }

        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        };

        console.log('Fetching data from backend...');
        const [dashboardRes, usersRes, hotelOwnersRes, packagesRes, bookingsRes] = await Promise.all([
          fetch('http://localhost:5000/api/admin/dashboard', { headers }),
          fetch('http://localhost:5000/api/admin/users', { headers }),
          fetch('http://localhost:5000/api/admin/hotel-owners', { headers }),
          fetch('http://localhost:5000/api/admin/packages', { headers }),
          fetch('http://localhost:5000/api/admin/all-bookings', { headers }),
        ]);

        // Check if any request failed
        if (!dashboardRes.ok || !usersRes.ok || !hotelOwnersRes.ok || !packagesRes.ok || !bookingsRes.ok) {
          const errorRes = [dashboardRes, usersRes, hotelOwnersRes, packagesRes, bookingsRes].find(res => !res.ok);
          const errorData = await errorRes?.json();
          throw new Error(errorData?.message || 'Failed to fetch data');
        }

        const [dashboardData, usersData, hotelOwnersData, packagesData, bookingsData] = await Promise.all([
          dashboardRes.json(),
          usersRes.json(),
          hotelOwnersRes.json(),
          packagesRes.json(),
          bookingsRes.json(),
        ]);

        // Validate booking data
        const validBookings = Array.isArray(bookingsData) ? bookingsData.filter(booking => 
          booking && 
          booking.packageId && 
          booking.userId && 
          typeof booking.packageId === 'object' &&
          typeof booking.userId === 'object'
        ) : [];

        console.log('Data fetched successfully:', { 
          dashboardData, 
          usersData, 
          hotelOwnersData, 
          packagesData, 
          validBookings 
        });

        setData(dashboardData);
        setUsers(usersData);
        setHotelOwners(hotelOwnersData);
        setPackages(packagesData);
        setBookings(validBookings);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error(error instanceof Error ? error.message : 'Failed to fetch data');
      }
    };

    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
  };

  const renderDashboardCards = () => (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      <motion.div
        className="bg-white/20 backdrop-blur-xl rounded-xl shadow-lg p-6 border border-green-300/30 hover:bg-white/30 transition-all duration-300 cursor-pointer"
        variants={cardVariants}
        whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(34, 197, 94, 0.3)' }}
        onClick={() => setActiveView('users')}
      >
        <div className="flex items-center">
          <Users className="h-10 w-10 text-green-500 mr-4" />
          <div>
            <p className="text-3xl font-bold text-green-700">{data.totalUsers}</p>
            <p className="text-green-400 text-sm">Total Users</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="bg-white/20 backdrop-blur-xl rounded-xl shadow-lg p-6 border border-red-300/30 hover:bg-white/30 transition-all duration-300 cursor-pointer"
        variants={cardVariants}
        whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(239, 68, 68, 0.3)' }}
        onClick={() => setActiveView('hotelOwners')}
      >
        <div className="flex items-center">
          <Hotel className="h-10 w-10 text-red-500 mr-4" />
          <div>
            <p className="text-3xl font-bold text-red-700">{data.totalHotelOwners}</p>
            <p className="text-red-400 text-sm">Hotel Owners</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="bg-white/20 backdrop-blur-xl rounded-xl shadow-lg p-6 border border-yellow-300/30 hover:bg-white/30 transition-all duration-300 cursor-pointer"
        variants={cardVariants}
        whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(234, 179, 8, 0.3)' }}
        onClick={() => setActiveView('packages')}
      >
        <div className="flex items-center">
          <Package className="h-10 w-10 text-yellow-500 mr-4" />
          <div>
            <p className="text-3xl font-bold text-yellow-700">{data.totalPackages}</p>
            <p className="text-yellow-400 text-sm">Total Packages</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="bg-white/20 backdrop-blur-xl rounded-xl shadow-lg p-6 border border-green-300/30 hover:bg-white/30 transition-all duration-300 cursor-pointer"
        variants={cardVariants}
        whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(34, 197, 94, 0.3)' }}
        onClick={() => setActiveView('bookings')}
      >
        <div className="flex items-center">
          <DollarSign className="h-10 w-10 text-green-500 mr-4" />
          <div>
            <p className="text-3xl font-bold text-green-700">{data.totalBookings}</p>
            <p className="text-green-400 text-sm">Total Bookings</p>
          </div>
        </div>
      </motion.div>
    </div>
  );

  const handleDelete = async (id: string, type: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      setItemToDelete({ id, type });
      setIsDeleteModalOpen(true);
    } catch (error) {
      console.error('Error in handleDelete:', error);
      toast.error('Failed to initiate delete operation');
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      console.log('Deleting item:', itemToDelete);
      const response = await fetch(`http://localhost:5000/api/admin/${itemToDelete.type}/${itemToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete');
      }

      const responseData = await response.json();
      console.log('Delete response:', responseData);

      // Update the state based on what was deleted
      switch (itemToDelete.type) {
        case 'users':
          setUsers(users.filter(user => user._id !== itemToDelete.id));
          setData(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
          break;
        case 'hotel-owners':
          setHotelOwners(hotelOwners.filter(owner => owner._id !== itemToDelete.id));
          setData(prev => ({ ...prev, totalHotelOwners: prev.totalHotelOwners - 1 }));
          break;
        case 'packages':
          setPackages(packages.filter(pkg => pkg._id !== itemToDelete.id));
          setData(prev => ({ ...prev, totalPackages: prev.totalPackages - 1 }));
          // Also update bookings that might be associated with this package
          setBookings(bookings.filter(booking => booking.packageId._id !== itemToDelete.id));
          setData(prev => ({
            ...prev,
            totalPackages: prev.totalPackages - 1,
            totalBookings: prev.totalBookings - bookings.filter(b => b.packageId._id === itemToDelete.id).length
          }));
          break;
        case 'bookings':
          setBookings(bookings.filter(booking => booking._id !== itemToDelete.id));
          setData(prev => ({ ...prev, totalBookings: prev.totalBookings - 1 }));
          break;
      }

      toast.success(responseData.message || `${itemToDelete.type.slice(0, -1)} deleted successfully`);
    } catch (error) {
      console.error('Error deleting:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete. Please try again.');
    } finally {
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const DeleteModal: React.FC<DeleteModalProps> = ({ isOpen, onClose, onConfirm, itemType }) => {
    if (!isOpen) return null;

    return (
      <motion.div
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4">Confirm Delete</h3>
          <p className="text-gray-600 mb-6">
            Are you sure you want to delete this {itemType}? This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-4">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Delete
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  const renderBookingsTable = () => (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-green-700">Bookings List</h2>
        <button
          onClick={() => setActiveView('dashboard')}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
        >
          Back to Dashboard
        </button>
      </div>
      <table className={tableClasses}>
        <thead className="bg-gray-800/50">
          <tr>
            <th className={thClasses}>Package</th>
            <th className={thClasses}>User</th>
            <th className={thClasses}>Travel Date</th>
            <th className={thClasses}>Persons</th>
            <th className={thClasses}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.length === 0 ? (
            <tr>
              <td colSpan={5} className="text-center py-8 text-gray-500">
                No bookings available
              </td>
            </tr>
          ) : (
            bookings.map((booking) => (
              booking && booking.packageId && booking.userId ? (
                <tr key={booking._id}>
                  <td className={tdClasses}>{booking.packageId.title || 'N/A'}</td>
                  <td className={tdClasses}>{booking.userId.name || 'N/A'}</td>
                  <td className={tdClasses}>
                    {booking.travelDate ? new Date(booking.travelDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'N/A'}
                  </td>
                  <td className={tdClasses}>{booking.numberOfPersons || 0} person(s)</td>
                  <td className={tdClasses}>
                    <button
                      onClick={() => handleDelete(booking._id, 'bookings')}
                      className={deleteButtonClasses}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ) : null
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  const renderDetailView = () => {
    const tableClasses = "w-full bg-white/10 backdrop-blur-xl rounded-xl shadow-lg overflow-hidden";
    const thClasses = "px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider";
    const tdClasses = "px-6 py-4 whitespace-nowrap text-gray-300";
    const deleteButtonClasses = "p-2 text-red-400 hover:text-red-300 transition-colors";

    switch (activeView) {
      case 'users':
        return (
          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-green-700">User List</h2>
              <button
                onClick={() => setActiveView('dashboard')}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
              >
                Back to Dashboard
              </button>
            </div>
            <table className={tableClasses}>
              <thead className="bg-gray-800/50">
                <tr>
                  <th className={thClasses}>Name</th>
                  <th className={thClasses}>Email</th>
                  <th className={thClasses}>Created At</th>
                  <th className={thClasses}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/30">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className={tdClasses}>{user.name}</td>
                    <td className={tdClasses}>{user.email}</td>
                    <td className={tdClasses}>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className={tdClasses}>
                      <button
                        onClick={() => handleDelete(user._id, 'users')}
                        className={deleteButtonClasses}
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'hotelOwners':
        return (
          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-red-700">Hotel Owners List</h2>
              <button
                onClick={() => setActiveView('dashboard')}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Back to Dashboard
              </button>
            </div>
            <table className={tableClasses}>
              <thead className="bg-gray-800/50">
                <tr>
                  <th className={thClasses}>Name</th>
                  <th className={thClasses}>Email</th>
                  <th className={thClasses}>Hotel Name</th>
                  <th className={thClasses}>Location</th>
                  <th className={thClasses}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/30">
                {hotelOwners.map((owner) => (
                  <tr key={owner._id}>
                    <td className={tdClasses}>{owner.name}</td>
                    <td className={tdClasses}>{owner.email}</td>
                    <td className={tdClasses}>{owner.hotelName}</td>
                    <td className={tdClasses}>{owner.hotelLocation}</td>
                    <td className={tdClasses}>
                      <button
                        onClick={() => handleDelete(owner._id, 'hotel-owners')}
                        className={deleteButtonClasses}
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'packages':
        return (
          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-yellow-700">Packages List</h2>
              <button
                onClick={() => setActiveView('dashboard')}
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
              >
                Back to Dashboard
              </button>
            </div>
            <table className={tableClasses}>
              <thead className="bg-gray-800/50">
                <tr>
                  <th className={thClasses}>Title</th>
                  <th className={thClasses}>Destination</th>
                  <th className={thClasses}>Price</th>
                  <th className={thClasses}>Duration</th>
                  <th className={thClasses}>Hotel Owner</th>
                  <th className={thClasses}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/30">
                {packages.map((pkg) => (
                  <tr key={pkg._id} className="hover:bg-white/5 transition-colors">
                    <td className={tdClasses}>{pkg.title}</td>
                    <td className={tdClasses}>{pkg.destination}</td>
                    <td className={tdClasses}>${pkg.price}</td>
                    <td className={tdClasses}>{pkg.duration}</td>
                    <td className={tdClasses}>{pkg.createdBy.name}</td>
                    <td className={tdClasses}>
                      <button
                        onClick={() => handleDelete(pkg._id, 'packages')}
                        className={`${deleteButtonClasses} focus:outline-none focus:ring-2 focus:ring-red-500 rounded-full`}
                        title="Delete package"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {packages.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-400">
                      No packages available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        );

      case 'bookings':
        return renderBookingsTable();

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-200 via-yellow-100 to-red-200 font-sans relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-green-300 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-red-300 rounded-full mix-blend-overlay filter blur-3xl animate-float delay-700"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-yellow-300 rounded-full mix-blend-overlay filter blur-3xl animate-pulse delay-300"></div>
      </div>

      {/* Main Content */}
      <motion.div
        className="relative z-10 max-w-7xl mx-auto py-16 px-6 space-y-12"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <h1 className="text-4xl md:text-5xl font-extrabold text-green-800 text-center tracking-tight drop-shadow-lg">
          Admin Prism Dashboard
        </h1>

        {activeView === 'dashboard' ? renderDashboardCards() : renderDetailView()}
      </motion.div>

      <AnimatePresence>
        {isDeleteModalOpen && (
          <DeleteModal
            isOpen={isDeleteModalOpen}
            onClose={() => {
              setIsDeleteModalOpen(false);
              setItemToDelete(null);
            }}
            onConfirm={confirmDelete}
            itemType={itemToDelete?.type.slice(0, -1) || ''}
          />
        )}
      </AnimatePresence>

      {/* Custom CSS for Animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .animate-float {
          animation: float 5s ease-in-out infinite;
        }
        .delay-700 {
          animation-delay: 0.7s;
        }
        .delay-300 {
          animation-delay: 0.3s;
        }
      `}</style>
    </div>
  );
}