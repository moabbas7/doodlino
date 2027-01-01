"use client";

import TimeZoneCombobox from "@/components/ui/time-zone-combobox";

const cities = [
  { name: "Los Angeles", country: "United States", zone: "America/Los_Angeles" },
  { name: "New York", country: "United States", zone: "America/New_York" },
  { name: "São Paulo", country: "Brazil", zone: "America/Sao_Paulo" },
  { name: "London", country: "United Kingdom", zone: "Europe/London" },
  { name: "Berlin", country: "Germany", zone: "Europe/Berlin" },
  { name: "Nairobi", country: "Kenya", zone: "Africa/Nairobi" },
  { name: "Dubai", country: "Emirates", zone: "Asia/Dubai" },
  { name: "Karachi", country: "Pakistan", zone: "Asia/Karachi" },
  { name: "Kuala Lumpur", country: "Malaysia", zone: "Asia/Kuala_Lumpur" },
  { name: "Tokyo", country: "Japan", zone: "Asia/Tokyo" },
  { name: "Sydney", country: "Australia", zone: "Australia/Sydney" },
  { name: "Auckland", country: "New Zealand", zone: "Pacific/Auckland" },
];

export default function Demo() {
  return (
    <div className="mx-auto flex min-h-[500px] w-full max-w-md justify-center p-4 pt-8 sm:p-8">
      <TimeZoneCombobox label="Where is your guest?" cities={cities} defaultValue="Asia/Tokyo" />
    </div>
  );
}
