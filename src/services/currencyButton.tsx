import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { apiService } from "./api";

export default function CountryCurrencySelector() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true); // Loading state

  const GetCountriessList = async () => {
    setLoading(true);
    try {
      const response = await apiService.getCountriess();
      setData(response || []);
    } catch (error) {
      console.error("Error fetching country list:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    GetCountriessList();
  }, []);

  const userCurrency = user?.currency;
  const matchedCountry = data?.find(
    (item) => item.currencyCode === userCurrency
  );
  const countryCode = matchedCountry?.countryCode;

  // Loading state with spinner
  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg bg-white">
        <div className="w-5 h-5 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin"></div>
      </div>
    );
  }

 
  return (
    <div className="flex items-center gap-2 px-1 py-1 border border-gray-200 rounded-lg bg-white">
      <img
        src={`https://flagsapi.com/${countryCode}/flat/24.png`}
        className="w-8 h-6 rounded"
        alt="flag"
      />
      <span className="text-sm font-medium">{userCurrency}</span>
    </div>
  );
}
