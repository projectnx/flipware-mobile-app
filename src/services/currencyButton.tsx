import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { apiService } from "./api";

interface CountryCurrencyItem {
  countryCode?: string;
  currencyCode?: string;
  countryName?: string;
}

// Prefer the primary sovereign country for shared/multi-country currencies
// so alphabetical API ordering (e.g. Lesotho before South Africa) doesn't pick the wrong flag.
const PRIMARY_COUNTRY_BY_CURRENCY: Record<string, string> = {
  ZAR: "ZA",
  USD: "US",
  GBP: "GB",
  EUR: "DE",
  AUD: "AU",
  NZD: "NZ",
  CHF: "CH",
  NOK: "NO",
  DKK: "DK",
  INR: "IN",
  SGD: "SG",
  MAD: "MA",
  ILS: "IL",
  AED: "AE",
  SAR: "SA",
  CAD: "CA",
  JPY: "JP",
  CNY: "CN",
  PKR: "PK",
  BDT: "BD",
  LKR: "LK",
  NPR: "NP",
  MYR: "MY",
  THB: "TH",
  IDR: "ID",
  PHP: "PH",
  NGN: "NG",
  KES: "KE",
  GHS: "GH",
  EGP: "EG",
  TRY: "TR",
  BRL: "BR",
  MXN: "MX",
};

export default function CountryCurrencySelector() {
  const { user } = useAuth();
  const [data, setData] = useState<CountryCurrencyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  const GetCountriessList = async () => {
    setLoading(true);
    try {
      const response = await apiService.getCountriess();
      setData(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error("Error fetching country list:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    GetCountriessList();
  }, []);

  const userCurrency = (user?.currency || "").trim();
  const normalizedCurrency = userCurrency.toUpperCase();
  const userCountryCode = String(user?.countryCode || "").trim().toUpperCase();

  const resolvedCountryCode = (() => {
    if (!normalizedCurrency) return "";

    if (PRIMARY_COUNTRY_BY_CURRENCY[normalizedCurrency]) {
      return PRIMARY_COUNTRY_BY_CURRENCY[normalizedCurrency];
    }

    if (userCountryCode) {
      const userMatched = data.find(
        (item) =>
          item.currencyCode?.toUpperCase() === normalizedCurrency &&
          item.countryCode?.toUpperCase() === userCountryCode
      );
      if (userMatched?.countryCode) {
        return userMatched.countryCode.toUpperCase();
      }
    }

    const isoPrefix = normalizedCurrency.slice(0, 2);
    const prefixMatch = data.find(
      (item) =>
        item.currencyCode?.toUpperCase() === normalizedCurrency &&
        item.countryCode?.toUpperCase() === isoPrefix
    );
    if (prefixMatch?.countryCode) {
      return prefixMatch.countryCode.toUpperCase();
    }

    const firstMatch = data.find(
      (item) => item.currencyCode?.toUpperCase() === normalizedCurrency
    );
    if (firstMatch?.countryCode) {
      return firstMatch.countryCode.toUpperCase();
    }

    return /^[A-Z]{2}$/.test(isoPrefix) ? isoPrefix : "";
  })();

  useEffect(() => {
    setImgError(false);
  }, [resolvedCountryCode]);

  if (!userCurrency && !loading) {
    return null;
  }

  if (loading && !resolvedCountryCode) {
    return (
      <div className="flex items-center gap-2 px-2.5 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        <div className="w-4 h-4 border-2 border-gray-200 dark:border-gray-600 border-t-gray-600 dark:border-t-gray-200 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 px-2 py-1 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100">
      {resolvedCountryCode && !imgError && (
        <img
          src={`https://flagsapi.com/${resolvedCountryCode}/flat/64.png`}
          className="w-6 h-5 object-contain rounded-sm shrink-0"
          alt={`${resolvedCountryCode} flag`}
          onError={() => setImgError(true)}
        />
      )}
      <span className="text-xs sm:text-sm font-semibold tracking-tight">
        {userCurrency}
      </span>
    </div>
  );
}
