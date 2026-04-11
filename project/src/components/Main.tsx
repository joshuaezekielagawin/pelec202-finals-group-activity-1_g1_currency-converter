// Full React Currency Converter App (Single-file example for simplicity)
// You can split this into multiple files as needed

import React, { useEffect, useState } from "react";
import axios from "axios";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

const API_KEY = process.env.API_KEY_CURRENCY_EXCHANGE; // Make sure to set this in your .env file
const BASE_URL = "https://api.exchangerate-api.com/v4/latest"; // replace with your preferred API

// Currency to Country Code Mapping for Flag Display
const CURRENCY_TO_COUNTRY: Record<string, string> = {
  AED: "ae", AFN: "af", ALL: "al", AMD: "am", ANG: "bq", AOA: "ao", ARS: "ar",
  AUD: "au", AWG: "aw", AZN: "az", BAM: "ba", BBD: "bb", BDT: "bd", BGN: "bg",
  BHD: "bh", BIF: "bi", BMD: "bm", BND: "bn", BOB: "bo", BRL: "br", BSD: "bs",
  BTC: "us", BTN: "bt", BWP: "bw", BYN: "by", BZD: "bz", CAD: "ca", CDF: "cd",
  CHE: "ch", CHF: "ch", CHW: "ch", CLF: "cl", CLP: "cl", CNH: "cn", CNY: "cn",
  COP: "co", COU: "co", CRC: "cr", CUC: "cu", CUP: "cu", CVE: "cv", CZK: "cz",
  DJF: "dj", DKK: "dk", DOP: "do", DZD: "dz", EGP: "eg", ERN: "er", ETB: "et",
  EUR: "eu", FJD: "fj", FKP: "fk", GBP: "gb", GEL: "ge", GGP: "gg", GHS: "gh",
  GIP: "gi", GMD: "gm", GNF: "gn", GTQ: "gt", GYD: "gy", HKD: "hk", HNL: "hn",
  HRK: "hr", HTG: "ht", HUF: "hu", IDR: "id", ILS: "il", IMP: "im", INR: "in",
  IQD: "iq", IRR: "ir", ISK: "is", JEP: "je", JMD: "jm", JOD: "jo", JPY: "jp",
  KES: "ke", KGS: "kg", KHR: "kh", KMF: "km", KPW: "kp", KRW: "kr", KWD: "kw",
  KYD: "ky", KZT: "kz", LAK: "la", LBP: "lb", LKR: "lk", LRD: "lr", LSL: "ls",
  LYD: "ly", MAD: "ma", MDL: "md", MGA: "mg", MKD: "mk", MMK: "mm", MNT: "mn",
  MOP: "mo", MRU: "mr", MUR: "mu", MVR: "mv", MWK: "mw", MXN: "mx", MXV: "mx",
  MYR: "my", MZN: "mz", NAD: "na", NGN: "ng", NIO: "ni", NOK: "no", NPR: "np",
  NZD: "nz", OMR: "om", PAB: "pa", PEN: "pe", PGK: "pg", PHP: "ph", PKR: "pk",
  PLN: "pl", PYG: "py", QAR: "qa", RON: "ro", RSD: "rs", RUB: "ru", RWF: "rw",
  SAR: "sa", SBD: "sb", SCR: "sc", SDG: "sd", SEK: "se", SGD: "sg", SHP: "sh",
  SLL: "sl", SOS: "so", SRD: "sr", SSP: "ss", STN: "st", SYP: "sy", SZL: "sz",
  THB: "th", TJS: "tj", TMT: "tm", TND: "tn", TOP: "to", TRY: "tr", TTD: "tt",
  TVD: "tv", TWD: "tw", TZS: "tz", UAH: "ua", UGX: "ug", USD: "us", USN: "us",
  UYI: "uy", UYU: "uy", UZS: "uz", VEF: "ve", VES: "ve", VND: "vn", VUV: "vu",
  WST: "ws", XAF: "cm", XAG: "us", XAU: "us", XBA: "us", XBB: "us", XBC: "us",
  XBD: "us", XCD: "ag", XDR: "us", XOF: "bf", XPD: "us", XPF: "pf", XPT: "us",
  XSU: "us", XTS: "us", XUA: "us", XXX: "us", YER: "ye", ZAR: "za", ZMW: "zm",
  ZWL: "zw"
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  AED: "د.إ", AFN: "؋", ALL: "L", AMD: "֏", ANG: "ƒ", AOA: "Kz", ARS: "$",
  AUD: "$", AWG: "ƒ", AZN: "₼", BAM: "KM", BBD: "$", BDT: "৳", BGN: "лв",
  BHD: ".د.ب", BIF: "FBu", BMD: "$", BND: "$", BOB: "Bs.", BRL: "R$",
  BSD: "$", BTC: "₿", BTN: "Nu.", BWP: "P", BYN: "Br", BZD: "$", CAD: "$",
  CDF: "FC", CHF: "CHF", CLP: "$", CNY: "¥", COP: "$", CRC: "₡", CUP: "$",
  CVE: "$", CZK: "Kč", DJF: "Fdj", DKK: "kr", DOP: "RD$", DZD: "دج",
  EGP: "£", ERN: "Nfk", ETB: "Br", EUR: "€", FJD: "$", FKP: "£",
  GBP: "£", GEL: "₾", GHS: "₵", GIP: "£", GMD: "D", GNF: "FG",
  GTQ: "Q", GYD: "$", HKD: "$", HNL: "L", HRK: "kn", HTG: "G",
  HUF: "Ft", IDR: "Rp", ILS: "₪", INR: "₹", IQD: "ع.د", IRR: "﷼",
  ISK: "kr", JMD: "$", JOD: "د.ا", JPY: "¥", KES: "KSh", KGS: "с",
  KHR: "៛", KMF: "CF", KPW: "₩", KRW: "₩", KWD: "د.ك", KYD: "$",
  KZT: "₸", LAK: "₭", LBP: "£", LKR: "Rs", LRD: "$", LSL: "L",
  LYD: "ل.د", MAD: "د.م.", MDL: "L", MGA: "Ar", MKD: "ден",
  MMK: "Ks", MNT: "₮", MOP: "P", MRU: "UM", MUR: "₨", MVR: "Rf",
  MWK: "MK", MXN: "$", MYR: "RM", MZN: "MT", NAD: "$", NGN: "₦",
  NIO: "C$", NOK: "kr", NPR: "₨", NZD: "$", OMR: "ر.ع.", PAB: "B/.",
  PEN: "S/", PGK: "K", PHP: "₱", PKR: "₨", PLN: "zł", PYG: "₲",
  QAR: "ر.ق", RON: "lei", RSD: "дин", RUB: "₽", RWF: "FRw",
  SAR: "ر.س", SBD: "$", SCR: "₨", SDG: "ج.س.", SEK: "kr", SGD: "$",
  SHP: "£", SLL: "Le", SOS: "S", SRD: "$", SSP: "£", STN: "Db",
  SYP: "£", SZL: "E", THB: "฿", TJS: "ЅМ", TMT: "T", TND: "د.ت",
  TOP: "T$", TRY: "₺", TTD: "$", TWD: "$", TZS: "Sh", UAH: "₴",
  UGX: "USh", USD: "$", UYU: "$", UZS: "so'm", VES: "Bs.",
  VND: "₫", VUV: "VT", WST: "T", XAF: "FCFA", XCD: "$", XOF: "CFA",
  XPF: "₣", YER: "﷼", ZAR: "R", ZMW: "ZK", ZWL: "$"
};

const getFlagUrl = (currencyCode: string): string => {
  const countryCode = CURRENCY_TO_COUNTRY[currencyCode] || "us";
  return `https://flagcdn.com/w80/${countryCode}.png`;
};

const getCurrencySymbol = (code: string) => {
  return CURRENCY_SYMBOLS[code] || code;
};

export default function App() {
  const [amount, setAmount] = useState(1);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("PHP");
  const [rates, setRates] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch rates
  const fetchRates = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.get(`${BASE_URL}/${from}?apikey=${API_KEY}`);
      setRates(res.data.rates);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setError("Failed to fetch exchange rates. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Convert currency
  useEffect(() => {
    if (rates[to]) {
      setResult((amount * rates[to]).toFixed(2));
    }
  }, [rates, amount, to]);

  // Fetch on load + polling for real-time board
  useEffect(() => {
    fetchRates();
    const interval = setInterval(fetchRates, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, [from]);

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const currencyOptions = Object.keys(rates);

  return (
    
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <title>Currency Converter</title>
      {/* Main Converter Card */}
      <div className="converter-card">
        <h1 className="converter-title">💱 Currency Converter</h1>

        {/* Amount Input */}
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="amount-input"
          placeholder="Enter amount"
          min="0"
          step="0.01"
        />

        {/* From / To Selectors */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', marginTop: '20px', alignItems: 'center' }}>
          <select value={from} onChange={(e) => setFrom(e.target.value)} className="currency-selector" style={{ flex: 1 }}>
            {currencyOptions.map((cur) => (
              <option key={cur}> {getCurrencySymbol(cur)} {cur} </option>
            ))}
          </select>

          <button onClick={handleSwap} className="swap-button" title="Swap currencies">⇄</button>

          <select value={to} onChange={(e) => setTo(e.target.value)} className="currency-selector" style={{ flex: 1 }}>
            {currencyOptions.map((cur) => (
              <option key={cur}> {getCurrencySymbol(cur)} {cur} </option>
            ))}
          </select>
        </div>

        {/* Loading Indicator */}
        {loading && <div className="loading-spinner">⏳ Loading rates...</div>}

        {/* Error Message */}
        {error && <div className="error-message">⚠️ {error}</div>}

        {/* Conversion Result */}
        {result && !loading && (
          <div className="result-text">
            <span>{getCurrencySymbol(from)} {amount} <strong>({from})</strong></span>
            <span style={{ display: 'block', margin: '8px 0', fontSize: '20px' }}>→</span>
            <span className="result-value">{getCurrencySymbol(to)} {result} ({to})</span>
          </div>
        )}

        {/* Last Updated */}
        {lastUpdated && (
          <p className="timestamp">🕐 Last updated: {lastUpdated}</p>
        )}
      </div>

      {/* Live Exchange Board */}
      <div className="exchange-board-card">
        <h2 className="board-title">📊 Live Exchange Rates ({from})</h2>
        <div className="exchange-grid">
          {Object.entries(rates)
            .slice(0, 6)
            .map(([currency, value]) => (
              <div key={currency} className="rate-item">
                <img 
                  src={getFlagUrl(currency)} 
                  alt={currency} 
                  style={{ width: '40px', height: '30px', borderRadius: '4px', marginBottom: '8px', objectFit: 'cover' }}
                />
                <p className="rate-currency">{from}/{currency}</p>
                <p className="rate-value">{getCurrencySymbol(currency)} {value}</p>
              </div>
            ))}
        </div>
      </div>

      {/* Currency Directory Table */}
      <div className="exchange-board-card" style={{ marginTop: '30px', maxWidth: '600px' }}>
        <h2 className="board-title">🌍 Currency Directory</h2>
        <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: '400px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #667eea', backgroundColor: '#f5f7fa' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Country</th>
                <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Flag</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Currency Code</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(rates).map(([currency], index) => (
                <tr 
                  key={currency} 
                  style={{ 
                    borderBottom: '1px solid #f0f0f0',
                    backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f3ff'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#ffffff' : '#f9f9f9'}
                >
                  <td style={{ padding: '12px', color: '#555' }}>
                    {new Intl.DisplayNames(['en'], { type: 'region' }).of(CURRENCY_TO_COUNTRY[currency]?.toUpperCase() || 'XZ') || 'Unknown'}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <img 
                      src={getFlagUrl(currency)} 
                      alt={currency} 
                      style={{ width: '50px', height: '35px', borderRadius: '4px', objectFit: 'cover', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                    />
                  </td>
                  <td style={{ padding: '12px', fontWeight: '600', color: '#667eea' }}>{currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        marginTop: '60px',
        paddingTop: '30px',
        paddingBottom: '30px',
        paddingLeft: '20px',
        paddingRight: '20px',
        borderTop: '2px solid #e0e0e0',
        textAlign: 'center',
        color: '#666',
        fontSize: '14px',
        maxWidth: '600px',
        width: '100%',
        backgroundColor: '#f9f9f9',
        borderRadius: '8px',
      }}>
        <p style={{ marginBottom: '10px', lineHeight: '1.6' }}>
          <strong>💱 Currency Converter</strong><br />
          A real-time currency converter application that uses live exchange rates API in React.
        </p>
        <p style={{ marginBottom: '0', color: '#999', fontSize: '13px' }}>
          Developed by PELEC202 Group 2 (S.Y 2025-2026)
        </p>
      </footer>
    </div>
  );
}
