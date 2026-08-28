import { 
  Home,
  MapPin, 
  HeartHandshake, 
  UserRoundSearch, 
  Map, 
  LayoutDashboard, 
  ShieldAlert, 
  Settings, 
  Hospital 
} from "lucide-react";

export const WARKARI_NAV_ITEMS = [
  {
    name: "मुख्यपृष्ठ",
    label: "Home",
    path: "/warkari",
    icon: Home,
  },
  {
    name: "पालखी ट्रॅकिंग",
    label: "Palkhi Track",
    path: "/warkari/palkhi",
    icon: MapPin,
  },
  {
    name: "आरोग्य सेवा",
    label: "Medical",
    path: "/warkari/medical",
    icon: HeartHandshake,
  },
  {
    name: "हरवलेले व्यक्ती",
    label: "Missing",
    path: "/warkari/report-missing",
    icon: UserRoundSearch,
  },
  {
    name: "वारी मार्ग",
    label: "Wari Route",
    path: "/warkari/route",
    icon: Map,
  },
];

export const AUTHORITY_NAV_ITEMS = [
  {
    name: "Control Board",
    path: "/authority",
    icon: LayoutDashboard,
  },
  {
    name: "Palkhi Updates",
    path: "/authority/palkhi",
    icon: MapPin,
  },
  {
    name: "Missing Reports",
    path: "/authority/missing",
    icon: ShieldAlert,
  },
  {
    name: "Facility Manager",
    path: "/authority/facilities",
    icon: Hospital,
  },
  {
    name: "Settings",
    path: "/authority/settings",
    icon: Settings,
  },
];

export const STORAGE_KEYS = {
  AUTH_ROLE: "warivaani_auth_role",
  AUTH_USER: "warivaani_auth_user",
};
