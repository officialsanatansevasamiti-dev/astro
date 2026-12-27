// server.ts
import crypto from "crypto";
import dotenv from "dotenv";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

// src/engine/data/indiaGeo.ts
var INDIA_GEO_DATABASE = [
  // Sacred & Astronomical Reference Observatories
  { id: "in-mp-ujjain", name: "Ujjain (Mahakaleshwar / Prime Meridian)", hindiName: "\u0909\u091C\u094D\u091C\u0948\u0928", country: "India", stateOrUt: "Madhya Pradesh", isUnionTerritory: false, district: "Ujjain", subdistrictTehsil: "Ujjain", settlementType: "Observatory", latitudeDeg: 23.1765, longitudeDeg: 75.7885, elevationMeters: 491, timeZone: "Asia/Kolkata" },
  { id: "in-up-varanasi", name: "Varanasi (Kashi)", hindiName: "\u0935\u093E\u0930\u093E\u0923\u0938\u0940", country: "India", stateOrUt: "Uttar Pradesh", isUnionTerritory: false, district: "Varanasi", subdistrictTehsil: "Varanasi Sadar", settlementType: "City", latitudeDeg: 25.3176, longitudeDeg: 82.9739, elevationMeters: 81, timeZone: "Asia/Kolkata" },
  { id: "in-dl-newdelhi", name: "New Delhi (Jantar Mantar)", hindiName: "\u0928\u0908 \u0926\u093F\u0932\u094D\u0932\u0940", country: "India", stateOrUt: "Delhi", isUnionTerritory: true, district: "New Delhi", subdistrictTehsil: "Connaught Place", settlementType: "City", latitudeDeg: 28.6139, longitudeDeg: 77.209, elevationMeters: 216, timeZone: "Asia/Kolkata" },
  { id: "in-up-prayagraj", name: "Prayagraj (Sangam)", hindiName: "\u092A\u094D\u0930\u092F\u093E\u0917\u0930\u093E\u091C", country: "India", stateOrUt: "Uttar Pradesh", isUnionTerritory: false, district: "Prayagraj", subdistrictTehsil: "Sadar", settlementType: "City", latitudeDeg: 25.4358, longitudeDeg: 81.8463, elevationMeters: 98, timeZone: "Asia/Kolkata" },
  { id: "in-up-ayodhya", name: "Ayodhya", hindiName: "\u0905\u092F\u094B\u0927\u094D\u092F\u093E", country: "India", stateOrUt: "Uttar Pradesh", isUnionTerritory: false, district: "Ayodhya", subdistrictTehsil: "Sohawal", settlementType: "City", latitudeDeg: 26.7922, longitudeDeg: 82.1998, elevationMeters: 93, timeZone: "Asia/Kolkata" },
  { id: "in-up-mathura", name: "Mathura", hindiName: "\u092E\u0925\u0941\u0930\u093E", country: "India", stateOrUt: "Uttar Pradesh", isUnionTerritory: false, district: "Mathura", subdistrictTehsil: "Mathura", settlementType: "City", latitudeDeg: 27.4924, longitudeDeg: 77.6737, elevationMeters: 174, timeZone: "Asia/Kolkata" },
  { id: "in-uk-haridwar", name: "Haridwar", hindiName: "\u0939\u0930\u093F\u0926\u094D\u0935\u093E\u0930", country: "India", stateOrUt: "Uttarakhand", isUnionTerritory: false, district: "Haridwar", subdistrictTehsil: "Haridwar", settlementType: "City", latitudeDeg: 29.9457, longitudeDeg: 78.1642, elevationMeters: 314, timeZone: "Asia/Kolkata" },
  { id: "in-uk-badrinath", name: "Badrinath", hindiName: "\u092C\u0926\u094D\u0930\u0940\u0928\u093E\u0925", country: "India", stateOrUt: "Uttarakhand", isUnionTerritory: false, district: "Chamoli", subdistrictTehsil: "Joshimath", settlementType: "Town", latitudeDeg: 30.7433, longitudeDeg: 79.4938, elevationMeters: 3100, timeZone: "Asia/Kolkata" },
  { id: "in-mh-mumbai", name: "Mumbai", hindiName: "\u092E\u0941\u0902\u092C\u0908", country: "India", stateOrUt: "Maharashtra", isUnionTerritory: false, district: "Mumbai City", subdistrictTehsil: "Mumbai", settlementType: "City", latitudeDeg: 19.076, longitudeDeg: 72.8777, elevationMeters: 14, timeZone: "Asia/Kolkata" },
  { id: "in-mh-pune", name: "Pune", hindiName: "\u092A\u0941\u0923\u0947", country: "India", stateOrUt: "Maharashtra", isUnionTerritory: false, district: "Pune", subdistrictTehsil: "Pune City", settlementType: "City", latitudeDeg: 18.5204, longitudeDeg: 73.8567, elevationMeters: 560, timeZone: "Asia/Kolkata" },
  { id: "in-mh-nashik", name: "Nashik (Trimbakeshwar)", hindiName: "\u0928\u093E\u0938\u093F\u0915", country: "India", stateOrUt: "Maharashtra", isUnionTerritory: false, district: "Nashik", subdistrictTehsil: "Nashik", settlementType: "City", latitudeDeg: 19.9975, longitudeDeg: 73.7898, elevationMeters: 584, timeZone: "Asia/Kolkata" },
  { id: "in-ka-bengaluru", name: "Bengaluru", hindiName: "\u092C\u0947\u0902\u0917\u0932\u0941\u0930\u0941", country: "India", stateOrUt: "Karnataka", isUnionTerritory: false, district: "Bengaluru Urban", subdistrictTehsil: "Bengaluru North", settlementType: "City", latitudeDeg: 12.9716, longitudeDeg: 77.5946, elevationMeters: 920, timeZone: "Asia/Kolkata" },
  { id: "in-ka-udupi", name: "Udupi", hindiName: "\u0909\u0921\u0941\u092A\u0940", country: "India", stateOrUt: "Karnataka", isUnionTerritory: false, district: "Udupi", subdistrictTehsil: "Udupi", settlementType: "City", latitudeDeg: 13.3409, longitudeDeg: 74.7421, elevationMeters: 27, timeZone: "Asia/Kolkata" },
  { id: "in-tn-chennai", name: "Chennai", hindiName: "\u091A\u0947\u0928\u094D\u0928\u0908", country: "India", stateOrUt: "Tamil Nadu", isUnionTerritory: false, district: "Chennai", subdistrictTehsil: "Mylapore", settlementType: "City", latitudeDeg: 13.0827, longitudeDeg: 80.2707, elevationMeters: 6, timeZone: "Asia/Kolkata" },
  { id: "in-tn-madurai", name: "Madurai", hindiName: "\u092E\u0926\u0941\u0930\u0948", country: "India", stateOrUt: "Tamil Nadu", isUnionTerritory: false, district: "Madurai", subdistrictTehsil: "Madurai South", settlementType: "City", latitudeDeg: 9.9252, longitudeDeg: 78.1198, elevationMeters: 134, timeZone: "Asia/Kolkata" },
  { id: "in-tn-kanchipuram", name: "Kanchipuram", hindiName: "\u0915\u093E\u0902\u091A\u0940\u092A\u0941\u0930\u092E", country: "India", stateOrUt: "Tamil Nadu", isUnionTerritory: false, district: "Kanchipuram", subdistrictTehsil: "Kanchipuram", settlementType: "City", latitudeDeg: 12.8342, longitudeDeg: 79.7036, elevationMeters: 83, timeZone: "Asia/Kolkata" },
  { id: "in-wb-kolkata", name: "Kolkata", hindiName: "\u0915\u094B\u0932\u0915\u093E\u0924\u093E", country: "India", stateOrUt: "West Bengal", isUnionTerritory: false, district: "Kolkata", subdistrictTehsil: "Kolkata", settlementType: "City", latitudeDeg: 22.5726, longitudeDeg: 88.3639, elevationMeters: 9, timeZone: "Asia/Kolkata" },
  { id: "in-rj-jaipur", name: "Jaipur (Jantar Mantar)", hindiName: "\u091C\u092F\u092A\u0941\u0930", country: "India", stateOrUt: "Rajasthan", isUnionTerritory: false, district: "Jaipur", subdistrictTehsil: "Jaipur", settlementType: "City", latitudeDeg: 26.9124, longitudeDeg: 75.7873, elevationMeters: 431, timeZone: "Asia/Kolkata" },
  { id: "in-rj-jaisalmer", name: "Jaisalmer (Western Frontier)", hindiName: "\u091C\u0948\u0938\u0932\u092E\u0947\u0930", country: "India", stateOrUt: "Rajasthan", isUnionTerritory: false, district: "Jaisalmer", subdistrictTehsil: "Jaisalmer", settlementType: "Town", latitudeDeg: 26.9157, longitudeDeg: 70.9083, elevationMeters: 225, timeZone: "Asia/Kolkata" },
  { id: "in-gj-ahmedabad", name: "Ahmedabad", hindiName: "\u0905\u0939\u092E\u0926\u093E\u092C\u093E\u0926", country: "India", stateOrUt: "Gujarat", isUnionTerritory: false, district: "Ahmedabad", subdistrictTehsil: "Ahmedabad City", settlementType: "City", latitudeDeg: 23.0225, longitudeDeg: 72.5714, elevationMeters: 53, timeZone: "Asia/Kolkata" },
  { id: "in-gj-dwarka", name: "Dwarka", hindiName: "\u0926\u094D\u0935\u093E\u0930\u0915\u093E", country: "India", stateOrUt: "Gujarat", isUnionTerritory: false, district: "Devbhoomi Dwarka", subdistrictTehsil: "Okhamandal", settlementType: "Town", latitudeDeg: 22.2442, longitudeDeg: 68.9685, elevationMeters: 11, timeZone: "Asia/Kolkata" },
  { id: "in-ap-tirupati", name: "Tirupati", hindiName: "\u0924\u093F\u0930\u0941\u092A\u0924\u093F", country: "India", stateOrUt: "Andhra Pradesh", isUnionTerritory: false, district: "Tirupati", subdistrictTehsil: "Tirupati Urban", settlementType: "City", latitudeDeg: 13.6288, longitudeDeg: 79.4192, elevationMeters: 162, timeZone: "Asia/Kolkata" },
  { id: "in-ap-visakhapatnam", name: "Visakhapatnam", hindiName: "\u0935\u093F\u0936\u093E\u0916\u093E\u092A\u0924\u094D\u0924\u0928\u092E", country: "India", stateOrUt: "Andhra Pradesh", isUnionTerritory: false, district: "Visakhapatnam", subdistrictTehsil: "Visakhapatnam Urban", settlementType: "City", latitudeDeg: 17.6868, longitudeDeg: 83.2185, elevationMeters: 45, timeZone: "Asia/Kolkata" },
  { id: "in-ts-hyderabad", name: "Hyderabad", hindiName: "\u0939\u0948\u0926\u0930\u093E\u092C\u093E\u0926", country: "India", stateOrUt: "Telangana", isUnionTerritory: false, district: "Hyderabad", subdistrictTehsil: "Shaikpet", settlementType: "City", latitudeDeg: 17.385, longitudeDeg: 78.4867, elevationMeters: 542, timeZone: "Asia/Kolkata" },
  { id: "in-kl-thiruvananthapuram", name: "Thiruvananthapuram", hindiName: "\u0924\u093F\u0930\u0941\u0935\u0928\u0902\u0924\u092A\u0941\u0930\u092E", country: "India", stateOrUt: "Kerala", isUnionTerritory: false, district: "Thiruvananthapuram", subdistrictTehsil: "Thiruvananthapuram", settlementType: "City", latitudeDeg: 8.5241, longitudeDeg: 76.9366, elevationMeters: 10, timeZone: "Asia/Kolkata" },
  { id: "in-kl-kochi", name: "Kochi", hindiName: "\u0915\u094B\u091A\u094D\u091A\u093F", country: "India", stateOrUt: "Kerala", isUnionTerritory: false, district: "Ernakulam", subdistrictTehsil: "Kanayannur", settlementType: "City", latitudeDeg: 9.9312, longitudeDeg: 76.2673, elevationMeters: 3, timeZone: "Asia/Kolkata" },
  { id: "in-or-puri", name: "Puri (Jagannath)", hindiName: "\u092A\u0941\u0930\u0940", country: "India", stateOrUt: "Odisha", isUnionTerritory: false, district: "Puri", subdistrictTehsil: "Puri Sadar", settlementType: "City", latitudeDeg: 19.8135, longitudeDeg: 85.8312, elevationMeters: 5, timeZone: "Asia/Kolkata" },
  { id: "in-or-bhubaneswar", name: "Bhubaneswar", hindiName: "\u092D\u0941\u0935\u0928\u0947\u0936\u094D\u0935\u0930", country: "India", stateOrUt: "Odisha", isUnionTerritory: false, district: "Khordha", subdistrictTehsil: "Bhubaneswar", settlementType: "City", latitudeDeg: 20.2961, longitudeDeg: 85.8245, elevationMeters: 45, timeZone: "Asia/Kolkata" },
  { id: "in-br-patna", name: "Patna", hindiName: "\u092A\u091F\u0928\u093E", country: "India", stateOrUt: "Bihar", isUnionTerritory: false, district: "Patna", subdistrictTehsil: "Patna Sadar", settlementType: "City", latitudeDeg: 25.5941, longitudeDeg: 85.1376, elevationMeters: 53, timeZone: "Asia/Kolkata" },
  { id: "in-br-gaya", name: "Gaya", hindiName: "\u0917\u092F\u093E", country: "India", stateOrUt: "Bihar", isUnionTerritory: false, district: "Gaya", subdistrictTehsil: "Gaya Town", settlementType: "City", latitudeDeg: 24.7914, longitudeDeg: 85.0002, elevationMeters: 111, timeZone: "Asia/Kolkata" },
  { id: "in-jh-ranchi", name: "Ranchi", hindiName: "\u0930\u093E\u0902\u091A\u0940", country: "India", stateOrUt: "Jharkhand", isUnionTerritory: false, district: "Ranchi", subdistrictTehsil: "Nagri", settlementType: "City", latitudeDeg: 23.3441, longitudeDeg: 85.3096, elevationMeters: 651, timeZone: "Asia/Kolkata" },
  { id: "in-cg-raipur", name: "Raipur", hindiName: "\u0930\u093E\u092F\u092A\u0941\u0930", country: "India", stateOrUt: "Chhattisgarh", isUnionTerritory: false, district: "Raipur", subdistrictTehsil: "Raipur", settlementType: "City", latitudeDeg: 21.2514, longitudeDeg: 81.6296, elevationMeters: 298, timeZone: "Asia/Kolkata" },
  { id: "in-mp-bhopal", name: "Bhopal", hindiName: "\u092D\u094B\u092A\u093E\u0932", country: "India", stateOrUt: "Madhya Pradesh", isUnionTerritory: false, district: "Bhopal", subdistrictTehsil: "Huzur", settlementType: "City", latitudeDeg: 23.2599, longitudeDeg: 77.4126, elevationMeters: 527, timeZone: "Asia/Kolkata" },
  { id: "in-up-lucknow", name: "Lucknow", hindiName: "\u0932\u0916\u0928\u090A", country: "India", stateOrUt: "Uttar Pradesh", isUnionTerritory: false, district: "Lucknow", subdistrictTehsil: "Lucknow", settlementType: "City", latitudeDeg: 26.8467, longitudeDeg: 80.9462, elevationMeters: 123, timeZone: "Asia/Kolkata" },
  { id: "in-hr-kurukshetra", name: "Kurukshetra", hindiName: "\u0915\u0941\u0930\u0941\u0915\u094D\u0937\u0947\u0924\u094D\u0930", country: "India", stateOrUt: "Haryana", isUnionTerritory: false, district: "Kurukshetra", subdistrictTehsil: "Thanesar", settlementType: "City", latitudeDeg: 29.9695, longitudeDeg: 76.8783, elevationMeters: 260, timeZone: "Asia/Kolkata" },
  { id: "in-pb-amritsar", name: "Amritsar", hindiName: "\u0905\u092E\u0943\u0924\u0938\u0930", country: "India", stateOrUt: "Punjab", isUnionTerritory: false, district: "Amritsar", subdistrictTehsil: "Amritsar-I", settlementType: "City", latitudeDeg: 31.634, longitudeDeg: 74.8723, elevationMeters: 234, timeZone: "Asia/Kolkata" },
  { id: "in-hp-shimla", name: "Shimla", hindiName: "\u0936\u093F\u092E\u0932\u093E", country: "India", stateOrUt: "Himachal Pradesh", isUnionTerritory: false, district: "Shimla", subdistrictTehsil: "Shimla Urban", settlementType: "City", latitudeDeg: 31.1048, longitudeDeg: 77.1734, elevationMeters: 2276, timeZone: "Asia/Kolkata" },
  { id: "in-as-guwahati", name: "Guwahati (Kamakhya)", hindiName: "\u0917\u0941\u0935\u093E\u0939\u093E\u091F\u0940", country: "India", stateOrUt: "Assam", isUnionTerritory: false, district: "Kamrup Metropolitan", subdistrictTehsil: "Guwahati", settlementType: "City", latitudeDeg: 26.1445, longitudeDeg: 91.7362, elevationMeters: 55, timeZone: "Asia/Kolkata" },
  { id: "in-ar-itanagar", name: "Itanagar", hindiName: "\u0908\u091F\u093E\u0928\u0917\u0930", country: "India", stateOrUt: "Arunachal Pradesh", isUnionTerritory: false, district: "Papum Pare", subdistrictTehsil: "Itanagar", settlementType: "City", latitudeDeg: 27.0844, longitudeDeg: 93.6053, elevationMeters: 350, timeZone: "Asia/Kolkata" },
  { id: "in-ar-dong", name: "Dong Valley (Easternmost India)", hindiName: "\u0921\u094B\u0902\u0917", country: "India", stateOrUt: "Arunachal Pradesh", isUnionTerritory: false, district: "Anjaw", subdistrictTehsil: "Walong", settlementType: "Village", latitudeDeg: 28.1528, longitudeDeg: 97.0225, elevationMeters: 1240, timeZone: "Asia/Kolkata" },
  { id: "in-mn-imphal", name: "Imphal", hindiName: "\u0907\u092E\u094D\u092B\u093E\u0932", country: "India", stateOrUt: "Manipur", isUnionTerritory: false, district: "Imphal West", subdistrictTehsil: "Lamphelpat", settlementType: "City", latitudeDeg: 24.817, longitudeDeg: 93.9368, elevationMeters: 786, timeZone: "Asia/Kolkata" },
  { id: "in-ml-shillong", name: "Shillong", hindiName: "\u0936\u093F\u0932\u093E\u0902\u0917", country: "India", stateOrUt: "Meghalaya", isUnionTerritory: false, district: "East Khasi Hills", subdistrictTehsil: "Mylliem", settlementType: "City", latitudeDeg: 25.5788, longitudeDeg: 91.8933, elevationMeters: 1496, timeZone: "Asia/Kolkata" },
  { id: "in-mz-aizawl", name: "Aizawl", hindiName: "\u0906\u0907\u091C\u094B\u0932", country: "India", stateOrUt: "Mizoram", isUnionTerritory: false, district: "Aizawl", subdistrictTehsil: "Aizawl", settlementType: "City", latitudeDeg: 23.7271, longitudeDeg: 92.7176, elevationMeters: 1132, timeZone: "Asia/Kolkata" },
  { id: "in-nl-kohima", name: "Kohima", hindiName: "\u0915\u094B\u0939\u093F\u092E\u093E", country: "India", stateOrUt: "Nagaland", isUnionTerritory: false, district: "Kohima", subdistrictTehsil: "Kohima Sadar", settlementType: "City", latitudeDeg: 25.6751, longitudeDeg: 94.1086, elevationMeters: 1444, timeZone: "Asia/Kolkata" },
  { id: "in-sk-gangtok", name: "Gangtok", hindiName: "\u0917\u0902\u0917\u091F\u094B\u0915", country: "India", stateOrUt: "Sikkim", isUnionTerritory: false, district: "Gangtok", subdistrictTehsil: "Gangtok", settlementType: "City", latitudeDeg: 27.3389, longitudeDeg: 88.6065, elevationMeters: 1650, timeZone: "Asia/Kolkata" },
  { id: "in-tr-agartala", name: "Agartala", hindiName: "\u0905\u0917\u0930\u0924\u0932\u093E", country: "India", stateOrUt: "Tripura", isUnionTerritory: false, district: "West Tripura", subdistrictTehsil: "Sadar", settlementType: "City", latitudeDeg: 23.8315, longitudeDeg: 91.2868, elevationMeters: 12, timeZone: "Asia/Kolkata" },
  { id: "in-ga-panaji", name: "Panaji", hindiName: "\u092A\u0923\u091C\u0940", country: "India", stateOrUt: "Goa", isUnionTerritory: false, district: "North Goa", subdistrictTehsil: "Tiswadi", settlementType: "City", latitudeDeg: 15.4909, longitudeDeg: 73.8278, elevationMeters: 7, timeZone: "Asia/Kolkata" },
  // Remaining Union Territories (all 8 UTs represented)
  { id: "in-jk-srinagar", name: "Srinagar", hindiName: "\u0936\u094D\u0930\u0940\u0928\u0917\u0930", country: "India", stateOrUt: "Jammu and Kashmir", isUnionTerritory: true, district: "Srinagar", subdistrictTehsil: "Srinagar South", settlementType: "City", latitudeDeg: 34.0837, longitudeDeg: 74.7973, elevationMeters: 1585, timeZone: "Asia/Kolkata" },
  { id: "in-la-leh", name: "Leh", hindiName: "\u0932\u0947\u0939", country: "India", stateOrUt: "Ladakh", isUnionTerritory: true, district: "Leh", subdistrictTehsil: "Leh", settlementType: "Town", latitudeDeg: 34.1526, longitudeDeg: 77.5771, elevationMeters: 3500, timeZone: "Asia/Kolkata" },
  { id: "in-ch-chandigarh", name: "Chandigarh", hindiName: "\u091A\u0902\u0921\u0940\u0917\u0922\u093C", country: "India", stateOrUt: "Chandigarh", isUnionTerritory: true, district: "Chandigarh", subdistrictTehsil: "Chandigarh", settlementType: "City", latitudeDeg: 30.7333, longitudeDeg: 76.7794, elevationMeters: 321, timeZone: "Asia/Kolkata" },
  { id: "in-py-puducherry", name: "Puducherry", hindiName: "\u092A\u0941\u0926\u0941\u091A\u0947\u0930\u0940", country: "India", stateOrUt: "Puducherry", isUnionTerritory: true, district: "Puducherry", subdistrictTehsil: "Puducherry", settlementType: "City", latitudeDeg: 11.9416, longitudeDeg: 79.8083, elevationMeters: 3, timeZone: "Asia/Kolkata" },
  { id: "in-an-portblair", name: "Sri Vijaya Puram (Port Blair)", hindiName: "\u0936\u094D\u0930\u0940 \u0935\u093F\u091C\u092F\u092A\u0941\u0930\u092E", country: "India", stateOrUt: "Andaman and Nicobar Islands", isUnionTerritory: true, district: "South Andaman", subdistrictTehsil: "Port Blair", settlementType: "City", latitudeDeg: 11.6234, longitudeDeg: 92.7265, elevationMeters: 16, timeZone: "Asia/Kolkata" },
  { id: "in-dn-daman", name: "Daman", hindiName: "\u0926\u092E\u0928", country: "India", stateOrUt: "Dadra and Nagar Haveli and Daman and Diu", isUnionTerritory: true, district: "Daman", subdistrictTehsil: "Daman", settlementType: "Town", latitudeDeg: 20.3974, longitudeDeg: 72.8328, elevationMeters: 5, timeZone: "Asia/Kolkata" },
  { id: "in-ld-kavaratti", name: "Kavaratti", hindiName: "\u0915\u0935\u0930\u0924\u094D\u0924\u0940", country: "India", stateOrUt: "Lakshadweep", isUnionTerritory: true, district: "Lakshadweep", subdistrictTehsil: "Kavaratti", settlementType: "Town", latitudeDeg: 10.5593, longitudeDeg: 72.6358, elevationMeters: 2, timeZone: "Asia/Kolkata" },
  // Sub-district / Village precision demonstrations (showing distinct coordinates from District HQ)
  { id: "in-up-varanasi-pindra", name: "Pindra (Varanasi Tehsil)", hindiName: "\u092A\u093F\u0902\u0921\u0930\u093E", country: "India", stateOrUt: "Uttar Pradesh", isUnionTerritory: false, district: "Varanasi", subdistrictTehsil: "Pindra", settlementType: "Village", latitudeDeg: 25.4426, longitudeDeg: 82.7851, elevationMeters: 82, timeZone: "Asia/Kolkata" },
  { id: "in-mh-pune-baramati", name: "Baramati", hindiName: "\u092C\u093E\u0930\u093E\u092E\u0924\u0940", country: "India", stateOrUt: "Maharashtra", isUnionTerritory: false, district: "Pune", subdistrictTehsil: "Baramati", settlementType: "Town", latitudeDeg: 18.1506, longitudeDeg: 74.5768, elevationMeters: 548, timeZone: "Asia/Kolkata" },
  { id: "in-rj-jaipur-chomu", name: "Chomu", hindiName: "\u091A\u094C\u092E\u0942\u0902", country: "India", stateOrUt: "Rajasthan", isUnionTerritory: false, district: "Jaipur", subdistrictTehsil: "Chomu", settlementType: "Town", latitudeDeg: 27.162, longitudeDeg: 75.722, elevationMeters: 465, timeZone: "Asia/Kolkata" },
  { id: "in-uk-rudraprayag-kedarnath", name: "Kedarnath", hindiName: "\u0915\u0947\u0926\u093E\u0930\u0928\u093E\u0925", country: "India", stateOrUt: "Uttarakhand", isUnionTerritory: false, district: "Rudraprayag", subdistrictTehsil: "Ukhimath", settlementType: "Village", latitudeDeg: 30.7346, longitudeDeg: 79.0669, elevationMeters: 3583, timeZone: "Asia/Kolkata" },
  { id: "in-gj-gir-somnath", name: "Somnath (Prabhas Patan)", hindiName: "\u0938\u094B\u092E\u0928\u093E\u0925", country: "India", stateOrUt: "Gujarat", isUnionTerritory: false, district: "Gir Somnath", subdistrictTehsil: "Patan-Veraval", settlementType: "Town", latitudeDeg: 20.888, longitudeDeg: 70.4012, elevationMeters: 8, timeZone: "Asia/Kolkata" },
  { id: "in-tn-ramanathapuram-rameswaram", name: "Rameswaram", hindiName: "\u0930\u093E\u092E\u0947\u0936\u094D\u0935\u0930\u092E", country: "India", stateOrUt: "Tamil Nadu", isUnionTerritory: false, district: "Ramanathapuram", subdistrictTehsil: "Rameswaram", settlementType: "Town", latitudeDeg: 9.2876, longitudeDeg: 79.3129, elevationMeters: 10, timeZone: "Asia/Kolkata" },
  { id: "in-mp-khandwa-omkareshwar", name: "Omkareshwar", hindiName: "\u0913\u0902\u0915\u093E\u0930\u0947\u0936\u094D\u0935\u0930", country: "India", stateOrUt: "Madhya Pradesh", isUnionTerritory: false, district: "Khandwa", subdistrictTehsil: "Punasa", settlementType: "Town", latitudeDeg: 22.2455, longitudeDeg: 76.1511, elevationMeters: 185, timeZone: "Asia/Kolkata" },
  // Global Reference Locations (verifying arbitrary timezones & latitudes)
  { id: "gl-gb-greenwich", name: "Greenwich Observatory", hindiName: "\u0917\u094D\u0930\u0940\u0928\u0935\u093F\u091A", country: "United Kingdom", stateOrUt: "Greater London", isUnionTerritory: false, district: "Greenwich", subdistrictTehsil: "Royal Borough", settlementType: "Observatory", latitudeDeg: 51.4769, longitudeDeg: -5e-4, elevationMeters: 46, timeZone: "Europe/London" },
  { id: "gl-us-newyork", name: "New York", hindiName: "\u0928\u094D\u092F\u0942\u092F\u0949\u0930\u094D\u0915", country: "United States", stateOrUt: "New York", isUnionTerritory: false, district: "New York County", subdistrictTehsil: "Manhattan", settlementType: "City", latitudeDeg: 40.7128, longitudeDeg: -74.006, elevationMeters: 10, timeZone: "America/New_York" },
  { id: "gl-jp-tokyo", name: "Tokyo", hindiName: "\u091F\u094B\u0915\u094D\u092F\u094B", country: "Japan", stateOrUt: "Tokyo", isUnionTerritory: false, district: "Chiyoda", subdistrictTehsil: "Chiyoda", settlementType: "City", latitudeDeg: 35.6762, longitudeDeg: 139.6503, elevationMeters: 40, timeZone: "Asia/Tokyo" }
];
function validateGeoRecord(raw) {
  const errors = [];
  if (!raw.name || raw.name.trim().length < 2) errors.push("Location name is required");
  if (typeof raw.latitudeDeg !== "number" || raw.latitudeDeg < -90 || raw.latitudeDeg > 90) {
    errors.push("latitudeDeg must be in [-90, 90]");
  }
  if (typeof raw.longitudeDeg !== "number" || raw.longitudeDeg < -180 || raw.longitudeDeg > 180) {
    errors.push("longitudeDeg must be in [-180, 180]");
  }
  if (!raw.timeZone) errors.push("IANA timeZone is required");
  if (errors.length > 0) return { valid: false, errors };
  return {
    valid: true,
    errors: [],
    normalized: {
      id: raw.id || `custom-${Date.now()}`,
      name: raw.name.trim(),
      hindiName: raw.hindiName || raw.name.trim(),
      country: raw.country || "India",
      stateOrUt: raw.stateOrUt || "Custom",
      isUnionTerritory: Boolean(raw.isUnionTerritory),
      district: raw.district || "Custom",
      subdistrictTehsil: raw.subdistrictTehsil || "Custom",
      settlementType: raw.settlementType || "Town",
      latitudeDeg: raw.latitudeDeg,
      longitudeDeg: raw.longitudeDeg,
      elevationMeters: typeof raw.elevationMeters === "number" ? raw.elevationMeters : 0,
      timeZone: raw.timeZone
    }
  };
}
function searchLocations(params) {
  const q = params.query?.trim().toLowerCase() || "";
  return INDIA_GEO_DATABASE.filter((loc) => {
    if (params.stateOrUt && loc.stateOrUt.toLowerCase() !== params.stateOrUt.toLowerCase()) {
      return false;
    }
    if (params.district && loc.district.toLowerCase() !== params.district.toLowerCase()) {
      return false;
    }
    if (params.settlementType && loc.settlementType.toLowerCase() !== params.settlementType.toLowerCase()) {
      return false;
    }
    if (!q) return true;
    return loc.name.toLowerCase().includes(q) || loc.hindiName.includes(q) || loc.stateOrUt.toLowerCase().includes(q) || loc.district.toLowerCase().includes(q) || loc.subdistrictTehsil.toLowerCase().includes(q);
  });
}
function getStatesAndUTsSummary() {
  const states = /* @__PURE__ */ new Set();
  const uts = /* @__PURE__ */ new Set();
  for (const loc of INDIA_GEO_DATABASE) {
    if (loc.country !== "India") continue;
    if (loc.isUnionTerritory) uts.add(loc.stateOrUt);
    else states.add(loc.stateOrUt);
  }
  return {
    indiaStatesCount: states.size,
    indiaUtsCount: uts.size,
    totalRecords: INDIA_GEO_DATABASE.length,
    states: Array.from(states).sort(),
    unionTerritories: Array.from(uts).sort()
  };
}

// src/engine/data/ruleDatabase.ts
var TRADITIONAL_RULE_DATABASE = [
  {
    ruleId: "DG-AST-001",
    ruleName: "Lahiri Chitrapaksha Ayanamsha",
    sanskritName: "\u091A\u093F\u0924\u094D\u0930\u093E\u092A\u0915\u094D\u0937\u0940\u092F \u0905\u092F\u0928\u093E\u0902\u0936\u0903",
    hindiName: "\u0932\u093E\u0939\u093F\u0930\u0940 (\u091A\u093F\u0924\u094D\u0930\u093E\u092A\u0915\u094D\u0937) \u0905\u092F\u0928\u093E\u0902\u0936",
    englishName: "Lahiri Chitrapaksha Ayanamsha",
    sourceReference: "Calendar Reform Committee (1955) / Indian Astronomical Ephemeris",
    calculationFormula: `\u03C8(T) = 23\xB015'00.658" (at J1956.0) + \u0394P_Lieske(T - T_1956); \u03BB_sid = (\u03BB_trop - \u03C8) mod 360\xB0`,
    inputParameters: ["jdTt", "tropicalLongitudeDeg"],
    outputDefinition: "Ayanamsha in degrees/DMS and Nirayana sidereal longitude [0, 360)",
    applicableWeekday: "All",
    applicableTithi: "All",
    applicableNakshatra: "All (Spica anchored at 180\xB000' Nirayana)",
    regionalApplicability: "Pan-Indian Standard (Official Government of India Panchang)",
    traditionProfile: "DRIK_NORTH_PURNIMANTA / DRIK_SOUTH_AMANTA",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-PAN-001",
    ruleName: "Tithi Lunar Day Calculation",
    sanskritName: "\u0924\u093F\u0925\u093F \u0917\u0923\u0928\u093E",
    hindiName: "\u0924\u093F\u0925\u093F \u0917\u0923\u0928\u093E",
    englishName: "Tithi (Lunar Day)",
    sourceReference: "Surya Siddhanta Ch. 14 / Drik Ganita",
    calculationFormula: "TithiIndex = floor(((\u03BB_moon_apparent - \u03BB_sun_apparent) mod 360\xB0) / 12\xB0) + 1",
    inputParameters: ["jdTt", "solarApparentLongitude", "lunarApparentLongitude"],
    outputDefinition: "Tithi 1\u201330 (Shukla 1\u201315, Krishna 1\u201315/Amavasya) with Brent root-solved transition times",
    applicableWeekday: "All",
    applicableTithi: "1\u201330",
    applicableNakshatra: "All",
    regionalApplicability: "Universal Vedic",
    traditionProfile: "All Profiles",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-PAN-002",
    ruleName: "Sunrise-Based Vaar (Weekday) Rule",
    sanskritName: "\u0938\u0942\u0930\u094D\u092F\u094B\u0926\u092F \u0906\u0927\u093E\u0930\u093F\u0924 \u0935\u093E\u0938\u0930\u0903",
    hindiName: "\u0938\u0942\u0930\u094D\u092F\u094B\u0926\u092F \u0906\u0927\u093E\u0930\u093F\u0924 \u0935\u093E\u0930",
    englishName: "Sunrise-Based Weekday (Vaar)",
    sourceReference: "Surya Siddhanta / Dharma Shastra Dinamana Rule",
    calculationFormula: "Vaar(t) = Weekday(mostRecentLocalSunrise(t, lat, lon))",
    inputParameters: ["utcTimestamp", "latitudeDeg", "longitudeDeg", "timeZone"],
    outputDefinition: "Vaar index 0\u20136 (Ravivasara..Shanivasara) switching at local astronomical sunrise",
    applicableWeekday: "All",
    applicableTithi: "All",
    applicableNakshatra: "All",
    regionalApplicability: "Universal Vedic",
    traditionProfile: "All Profiles",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-PAN-003",
    ruleName: "Nakshatra & 108 Pada Division",
    sanskritName: "\u0928\u0915\u094D\u0937\u0924\u094D\u0930 \u0924\u0925\u093E \u092A\u093E\u0926 \u0935\u093F\u092D\u093E\u0917\u0903",
    hindiName: "\u0928\u0915\u094D\u0937\u0924\u094D\u0930 \u090F\u0935\u0902 \u0967\u0966\u096E \u091A\u0930\u0923 (\u092A\u093E\u0926)",
    englishName: "Nakshatra & 108 Padas",
    sourceReference: "Vedanga Jyotisha / Brihat Parashara Hora Shastra",
    calculationFormula: "Nak = floor(\u03BB_moon_sid / 13.333333\xB0) + 1; GlobalPada = floor(\u03BB_moon_sid / 3.333333\xB0) + 1",
    inputParameters: ["lunarSiderealLongitude"],
    outputDefinition: "Nakshatra 1\u201327, Pada 1\u20134, Global Pada 1\u2013108, Akshara syllable",
    applicableWeekday: "All",
    applicableTithi: "All",
    applicableNakshatra: "1\u201327",
    regionalApplicability: "Universal Vedic",
    traditionProfile: "All Profiles",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-PAN-004",
    ruleName: "Nitya Yoga Summation",
    sanskritName: "\u0928\u093F\u0924\u094D\u092F \u092F\u094B\u0917\u0903",
    hindiName: "\u0928\u093F\u0924\u094D\u092F \u092F\u094B\u0917",
    englishName: "Nitya Yoga",
    sourceReference: "Surya Siddhanta / Muhurta Chintamani",
    calculationFormula: "Yoga = floor(((\u03BB_sun_sidereal + \u03BB_moon_sidereal) mod 360\xB0) / 13.333333\xB0) + 1",
    inputParameters: ["solarSiderealLongitude", "lunarSiderealLongitude"],
    outputDefinition: "Yoga 1\u201327 (Vishkumbha to Vaidhriti) with exact root-solved transition bounds",
    applicableWeekday: "All",
    applicableTithi: "All",
    applicableNakshatra: "All",
    regionalApplicability: "Universal Vedic",
    traditionProfile: "All Profiles",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-PAN-005",
    ruleName: "Karana & Vishti Bhadra Rule",
    sanskritName: "\u0915\u0930\u0923 \u0924\u0925\u093E \u092D\u0926\u094D\u0930\u093E \u0928\u093F\u092F\u092E\u0903",
    hindiName: "\u0915\u0930\u0923 \u090F\u0935\u0902 \u0935\u093F\u0937\u094D\u091F\u093F (\u092D\u0926\u094D\u0930\u093E)",
    englishName: "Karana & Bhadra Vasati",
    sourceReference: "Muhurta Chintamani Ch. 2",
    calculationFormula: "HalfTithi = floor(((\u03BB_moon - \u03BB_sun) mod 360\xB0) / 6\xB0); 0=Kimstughna, 1..56=7 Chara cycle, 57..59=Shakuni/Chatushpada/Naga",
    inputParameters: ["tithiAngleDeg", "moonRashi"],
    outputDefinition: "Karana type (11 classes), Vishti/Bhadra flag, and Swarga/Mrityu/Patala Vasati",
    applicableWeekday: "All",
    applicableTithi: "All (Vishti occurs on half-tithis 8, 15, 22, 29, 36, 43, 50, 57)",
    applicableNakshatra: "All",
    regionalApplicability: "Universal Vedic",
    traditionProfile: "All Profiles",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-TIM-001",
    ruleName: "Proportional Dinamana Ghati-Pala",
    sanskritName: "\u0926\u093F\u0928\u092E\u093E\u0928 \u0938\u093E\u092A\u0947\u0915\u094D\u0937 \u0918\u091F\u0940-\u092A\u0932",
    hindiName: "\u0926\u093F\u0928\u092E\u093E\u0928 \u0938\u093E\u092A\u0947\u0915\u094D\u0937 \u0918\u091F\u0940-\u092A\u0932",
    englishName: "Proportional Ghati-Pala Time",
    sourceReference: "Surya Siddhanta / Traditional Panchang Hora-Ghati",
    calculationFormula: "Day: Ghati = 30 * (t - Sunrise) / Dinamana; Night: Ghati = 30 + 30 * (t - Sunset) / Ratrimana",
    inputParameters: ["timestamp", "localSunrise", "localSunset", "nextSunrise"],
    outputDefinition: "Proportional Ghati (1\u201360), Pala (1\u201360), Vipala (1\u201360), Muhurta (1\u201330), Prahara (1\u20134)",
    applicableWeekday: "All",
    applicableTithi: "All",
    applicableNakshatra: "All",
    regionalApplicability: "Pan-Indian Muhurta & Ritual Timing",
    traditionProfile: "Configurable (PROPORTIONAL_DINAMANA vs FIXED_TRADITIONAL)",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-LAG-001",
    ruleName: "True Astronomical Sidereal Lagna",
    sanskritName: "\u0928\u093F\u0930\u092F\u0923 \u0932\u0917\u094D\u0928 \u0917\u0923\u093F\u0924\u092E\u094D",
    hindiName: "\u0928\u093F\u0930\u092F\u0923 \u0932\u0917\u094D\u0928 \u0917\u0923\u093F\u0924",
    englishName: "Sidereal Ascendant (Lagna)",
    sourceReference: "Surya Siddhanta Ch. 3 / Spherical Astronomy (Meeus Eq. 14.1)",
    calculationFormula: "\u03BB_asc_trop = atan2(cos(\u03B8), -(sin(\u03B8)cos(\u03B5) + tan(\u03C6)sin(\u03B5))); \u03BB_lagna = (\u03BB_asc_trop - \u03C8) mod 360\xB0",
    inputParameters: ["localSiderealTimeDeg", "trueObliquityDeg", "observerLatitudeDeg", "ayanamshaDeg"],
    outputDefinition: "Ascendant longitude, Rashi, Nakshatra, Pada, non-uniform start/end timestamps",
    applicableWeekday: "All",
    applicableTithi: "All",
    applicableNakshatra: "All",
    regionalApplicability: "Universal (Latitude-sensitive)",
    traditionProfile: "All Profiles",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-MUH-001",
    ruleName: "Rahu Kaal / Yamaganda / Gulika 8-Fold Division",
    sanskritName: "\u0930\u093E\u0939\u0941\u0915\u093E\u0932 \u092F\u092E\u0917\u0923\u094D\u0921 \u0917\u0941\u0932\u093F\u0915 \u0928\u093F\u092F\u092E\u0903",
    hindiName: "\u0930\u093E\u0939\u0941\u0915\u093E\u0932, \u092F\u092E\u0917\u0923\u094D\u0921 \u0935 \u0917\u0941\u0932\u093F\u0915 \u0915\u093E\u0932",
    englishName: "Rahu Kaal, Yamaganda & Gulika Kaal",
    sourceReference: "South & North Indian Muhurta Tradition",
    calculationFormula: "Segment = Dinamana / 8; Rahu=[8,2,7,5,6,4,3], Yama=[5,4,3,2,1,7,6], Gulika=[7,6,5,4,3,2,1]",
    inputParameters: ["sunrise", "sunset", "vaarIndex"],
    outputDefinition: "Exact local start and end timestamps scaled to daily Dinamana",
    applicableWeekday: "Sunday\u2013Saturday (index 0\u20136)",
    applicableTithi: "All",
    applicableNakshatra: "All",
    regionalApplicability: "Pan-Indian",
    traditionProfile: "DRIK_NORTH_PURNIMANTA / DRIK_SOUTH_AMANTA",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-MUH-002",
    ruleName: "Abhijit & Brahma Muhurta",
    sanskritName: "\u0905\u092D\u093F\u091C\u093F\u0924\u094D \u0924\u0925\u093E \u092C\u094D\u0930\u093E\u0939\u094D\u092E\u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0903",
    hindiName: "\u0905\u092D\u093F\u091C\u093F\u0924 \u090F\u0935\u0902 \u092C\u094D\u0930\u0939\u094D\u092E \u092E\u0941\u0939\u0942\u0930\u094D\u0924",
    englishName: "Abhijit & Brahma Muhurta",
    sourceReference: "Muhurta Chintamani / Ashtanga Hridaya",
    calculationFormula: "Abhijit = 8th/15 of Dinamana; Brahma = 14th/15 of Ratrimana (North) or Sunrise - 96m..48m (South)",
    inputParameters: ["sunrise", "sunset", "nextSunrise", "traditionProfile"],
    outputDefinition: "Exact auspicious window with Wednesday Abhijit advisory",
    applicableWeekday: "All (Wednesday advisory on Abhijit)",
    applicableTithi: "All",
    applicableNakshatra: "All",
    regionalApplicability: "Pan-Indian (Profile-selectable)",
    traditionProfile: "Configurable by Tradition Profile",
    version: "1.0.0",
    validationStatus: "Configurable"
  },
  {
    ruleId: "DG-GRA-001",
    ruleName: "Planetary Combustion (Asta / Maudhya) & Graha Yuddha",
    sanskritName: "\u0917\u094D\u0930\u0939\u093E\u0938\u094D\u0924 \u0924\u0925\u093E \u0917\u094D\u0930\u0939\u092F\u0941\u0926\u094D\u0927 \u0928\u093F\u092F\u092E\u0903",
    hindiName: "\u0917\u094D\u0930\u0939 \u0905\u0938\u094D\u0924 \u090F\u0935\u0902 \u0917\u094D\u0930\u0939 \u092F\u0941\u0926\u094D\u0927",
    englishName: "Combustion (Asta) & Planetary War",
    sourceReference: "Surya Siddhanta Ch. 7 & Ch. 9 / Brihat Parashara Hora Shastra",
    calculationFormula: "Asta if angular separation from Sun <= Orb(Graha, Direction); Yuddha if Tara Graha separation <= 1\xB0 (northernmost wins)",
    inputParameters: ["solarCoords", "planetCoords", "motionState"],
    outputDefinition: "Combust boolean, heliacal Drishya/Adrishya state, Planetary War winner",
    applicableWeekday: "All",
    applicableTithi: "All",
    applicableNakshatra: "All",
    regionalApplicability: "Universal Vedic",
    traditionProfile: "All Profiles",
    version: "1.0.0",
    validationStatus: "Cross-Checked"
  },
  {
    ruleId: "DG-CAL-001",
    ruleName: "Amanta / Purnimanta & Adhika Masa Detection",
    sanskritName: "\u0905\u092E\u093E\u0928\u094D\u0924 \u092A\u0942\u0930\u094D\u0923\u093F\u092E\u093E\u0928\u094D\u0924 \u0924\u0925\u093E \u0905\u0927\u093F\u0915\u092E\u093E\u0938 \u0928\u093F\u092F\u092E\u0903",
    hindiName: "\u0905\u092E\u093E\u0902\u0924, \u092A\u0942\u0930\u094D\u0923\u093F\u092E\u093E\u0902\u0924 \u090F\u0935\u0902 \u0905\u0927\u093F\u0915 \u092E\u093E\u0938",
    englishName: "Lunar Month & Adhika/Kshaya Masa",
    sourceReference: "Surya Siddhanta Ch. 14 / Dharmasindhu",
    calculationFormula: "Bracket synodic month [Amavasya_i, Amavasya_{i+1}]; 0 Solar Sankrantis -> Adhika Masa; 2 Sankrantis -> Kshaya Masa",
    inputParameters: ["prevAmavasyaJd", "nextAmavasyaJd", "solarSiderealLongitude"],
    outputDefinition: "Amanta & Purnimanta month names, Adhika/Kshaya flags, Shaka/Vikram Samvat",
    applicableWeekday: "All",
    applicableTithi: "1\u201330",
    applicableNakshatra: "All",
    regionalApplicability: "North India (Purnimanta) / South & West India (Amanta)",
    traditionProfile: "DRIK_NORTH_PURNIMANTA / DRIK_SOUTH_AMANTA",
    version: "1.0.0",
    validationStatus: "Verified"
  },
  {
    ruleId: "DG-YOG-001",
    ruleName: "Sarvartha Siddhi, Amrit Siddhi, Panchak & Tara/Chandra Bala",
    sanskritName: "\u0935\u093F\u0936\u0947\u0937 \u092A\u091E\u094D\u091A\u093E\u0919\u094D\u0917 \u092F\u094B\u0917\u093E\u0903",
    hindiName: "\u0938\u0930\u094D\u0935\u093E\u0930\u094D\u0925 \u0938\u093F\u0926\u094D\u0927\u093F, \u0905\u092E\u0943\u0924 \u0938\u093F\u0926\u094D\u0927\u093F, \u092A\u0902\u091A\u0915, \u0924\u093E\u0930\u093E \u0935 \u091A\u0928\u094D\u0926\u094D\u0930 \u092C\u0932",
    englishName: "Special Panchang Yogas & Personal Bala",
    sourceReference: "Muhurta Chintamani Ch. 1\u20132",
    calculationFormula: "Weekday \xD7 Nakshatra intersection matrices; Panchak = Moon in [300\xB0, 360\xB0) sidereal; Navatara = ((Nak_t - Nak_b + 27) mod 27 + 1) mod 9",
    inputParameters: ["vaarIndex", "nakshatraNumber", "tithiNumber", "moonSiderealDeg", "janmaNakshatra", "janmaRashi"],
    outputDefinition: "Explicit active/inactive status with classical rule string",
    applicableWeekday: "Specific per Yoga",
    applicableTithi: "Specific for Tripushkara/Dwipushkara",
    applicableNakshatra: "1\u201327",
    regionalApplicability: "Pan-Indian",
    traditionProfile: "All Profiles",
    version: "1.0.0",
    validationStatus: "Verified"
  }
];

// src/engine/math/julian.ts
var J2000_JD = 2451545;
var DAYS_PER_JULIAN_CENTURY = 36525;
var MS_PER_DAY = 864e5;
var DEG_TO_RAD = Math.PI / 180;
var RAD_TO_DEG = 180 / Math.PI;
var ARCSEC_TO_DEG = 1 / 3600;
function normalizeDeg(deg) {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}
function normalizeSignedDeg(deg) {
  const r = normalizeDeg(deg + 180) - 180;
  return r;
}
function degToDMS(deg, isUnsigned = true) {
  const sign = deg < 0 && !isUnsigned ? -1 : 1;
  const abs = isUnsigned ? normalizeDeg(deg) : Math.abs(deg);
  let d = Math.floor(abs);
  const minFloat = (abs - d) * 60;
  let m = Math.floor(minFloat);
  let s = (minFloat - m) * 60;
  if (s >= 59.995) {
    s = 0;
    m += 1;
  }
  if (m >= 60) {
    m = 0;
    d += 1;
  }
  const prefix = sign < 0 ? "-" : "";
  const formatted = `${prefix}${String(d).padStart(2, "0")}\xB0 ${String(m).padStart(2, "0")}' ${s.toFixed(2).padStart(5, "0")}"`;
  return { sign, degrees: d, minutes: m, seconds: s, formatted };
}
function gregorianToJD(year, month, day, hour = 0, minute = 0, second = 0, millisecond = 0) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const dayFraction = (hour + (minute + (second + millisecond / 1e3) / 60) / 60) / 24;
  const d = day + dayFraction;
  const isGregorian = year > 1582 || year === 1582 && (month > 10 || month === 10 && day >= 15);
  let b = 0;
  if (isGregorian) {
    const a = Math.floor(y / 100);
    b = 2 - a + Math.floor(a / 4);
  }
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}
function dateToJD(date) {
  return gregorianToJD(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    date.getUTCMilliseconds()
  );
}
function jdToDate(jd) {
  const jdPlus = jd + 0.5;
  const z = Math.floor(jdPlus);
  const f = jdPlus - z;
  let a = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 186721625e-2) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const dayExact = b - d - Math.floor(30.6001 * e) + f;
  const dayInt = Math.floor(dayExact);
  const fracDay = dayExact - dayInt;
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  const totalMs = Math.round(fracDay * MS_PER_DAY);
  const ms = (totalMs % 1e3 + 1e3) % 1e3;
  const totalSec = Math.floor(totalMs / 1e3);
  const second = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const minute = totalMin % 60;
  const hour = Math.floor(totalMin / 60);
  return new Date(Date.UTC(year, month - 1, dayInt, hour, minute, second, ms));
}
function julianCenturies(jd) {
  return (jd - J2000_JD) / DAYS_PER_JULIAN_CENTURY;
}
function dateToDecimalYear(date) {
  const y = date.getUTCFullYear();
  const start = Date.UTC(y, 0, 1, 0, 0, 0, 0);
  const end = Date.UTC(y + 1, 0, 1, 0, 0, 0, 0);
  return y + (date.getTime() - start) / (end - start);
}

// src/engine/math/coordinates.ts
function eclipticToEquatorial(lonDeg, latDeg, obliquityDeg) {
  const lam = lonDeg * DEG_TO_RAD;
  const bet = latDeg * DEG_TO_RAD;
  const eps = obliquityDeg * DEG_TO_RAD;
  const sinRa = Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps);
  const cosRa = Math.cos(lam);
  const raDeg = normalizeDeg(Math.atan2(sinRa, cosRa) * RAD_TO_DEG);
  const sinDec = Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam);
  const decDeg = Math.asin(Math.max(-1, Math.min(1, sinDec))) * RAD_TO_DEG;
  return { raDeg, decDeg };
}
function atmosphericRefractionDeg(trueAltitudeDeg, pressureHpa = 1013.25, tempC = 15) {
  if (trueAltitudeDeg < -2 || trueAltitudeDeg > 89.9) {
    return 0;
  }
  const h = Math.max(-1, trueAltitudeDeg);
  const rArcmin = 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * DEG_TO_RAD);
  const ptFactor = pressureHpa / 1010 * (283 / (273 + tempC));
  return Math.max(0, rArcmin * ptFactor / 60);
}
function equatorialToHorizontal(raDeg, decDeg, lstDeg, obsLatDeg, pressureHpa = 1013.25, tempC = 15) {
  const hourAngleDeg = normalizeSignedDeg(lstDeg - raDeg);
  const H = hourAngleDeg * DEG_TO_RAD;
  const phi = obsLatDeg * DEG_TO_RAD;
  const dec = decDeg * DEG_TO_RAD;
  const sinAlt = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H);
  const altitudeDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD_TO_DEG;
  const y = -Math.sin(H);
  const x = Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(H);
  const azimuthDeg = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);
  const refractionDeg = atmosphericRefractionDeg(altitudeDeg, pressureHpa, tempC);
  return {
    azimuthDeg,
    altitudeDeg,
    apparentAltitudeDeg: altitudeDeg + refractionDeg,
    refractionDeg,
    hourAngleDeg
  };
}
function angularSeparationDeg(lon1Deg, lat1Deg, lon2Deg, lat2Deg) {
  const a1 = lon1Deg * DEG_TO_RAD;
  const d1 = lat1Deg * DEG_TO_RAD;
  const a2 = lon2Deg * DEG_TO_RAD;
  const d2 = lat2Deg * DEG_TO_RAD;
  const da = a2 - a1;
  const num = Math.hypot(
    Math.cos(d2) * Math.sin(da),
    Math.cos(d1) * Math.sin(d2) - Math.sin(d1) * Math.cos(d2) * Math.cos(da)
  );
  const den = Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(da);
  return Math.atan2(num, den) * RAD_TO_DEG;
}

// src/engine/math/earthRotation.ts
var NUTATION_TERMS = [
  [0, 0, 0, 0, 1, -171996, -174.2, 92025, 8.9],
  [-2, 0, 0, 2, 2, -13187, -1.6, 5736, -3.1],
  [0, 0, 0, 2, 2, -2274, -0.2, 977, -0.5],
  [0, 0, 0, 0, 2, 2062, 0.2, -895, 0.5],
  [0, 1, 0, 0, 0, 1426, -3.4, 54, -0.1],
  [0, 0, 1, 0, 0, 712, 0.1, -7, 0],
  [-2, 1, 0, 2, 2, -517, 1.2, 224, -0.6],
  [0, 0, 0, 2, 1, -386, -0.4, 200, 0],
  [0, 0, 1, 2, 2, -301, 0, 129, -0.1],
  [-2, -1, 0, 2, 2, 217, -0.5, -95, 0.3],
  [-2, 0, 1, 0, 0, -158, 0, 0, 0],
  [-2, 0, 0, 2, 1, 129, 0.1, -70, 0],
  [0, 0, -1, 2, 2, 123, 0, -53, 0],
  [2, 0, 0, 0, 0, 63, 0, 0, 0],
  [0, 0, 1, 0, 1, 63, 0.1, -33, 0],
  [2, 0, -1, 2, 2, -59, 0, 26, 0],
  [0, 0, -1, 0, 1, -58, -0.1, 32, 0],
  [0, 0, 1, 2, 1, -51, 0, 27, 0],
  [-2, 0, 2, 0, 0, 48, 0, 0, 0],
  [0, 0, -2, 2, 1, 46, 0, -24, 0],
  [2, 0, 0, 2, 2, -38, 0, 16, 0],
  [0, 0, 2, 2, 2, -31, 0, 13, 0],
  [0, 0, 2, 0, 0, 29, 0, 0, 0],
  [-2, 0, 1, 2, 2, 29, 0, -12, 0],
  [0, 0, 0, 2, 0, 26, 0, 0, 0],
  [-2, 0, 0, 2, 0, -22, 0, 0, 0],
  [0, 0, -1, 2, 1, 21, 0, -10, 0],
  [0, 2, 0, 0, 0, 17, -0.1, 0, 0],
  [2, 0, -1, 0, 1, 16, 0, -8, 0],
  [-2, 2, 0, 2, 2, -16, 0.1, 7, 0],
  [0, 1, 0, 0, 1, -15, 0, 9, 0],
  [-2, 0, 1, 0, 1, -13, 0, 7, 0],
  [0, -1, 0, 0, 1, -12, 0, 6, 0],
  [0, 0, 2, -2, 0, 11, 0, 0, 0],
  [2, 0, -1, 2, 1, -10, 0, 5, 0],
  [2, 0, 1, 2, 2, -8, 0, 3, 0],
  [0, 1, 0, 2, 2, 7, 0, -3, 0],
  [-2, 1, 1, 0, 0, -7, 0, 0, 0],
  [0, -1, 0, 2, 2, -7, 0, 3, 0],
  [2, 0, 0, 2, 1, -7, 0, 3, 0],
  [2, 0, 1, 0, 0, 6, 0, 0, 0],
  [-2, 0, 2, 2, 2, 6, 0, -3, 0],
  [-2, 0, 1, 2, 1, 6, 0, -3, 0],
  [2, 0, -2, 0, 1, -6, 0, 3, 0],
  [2, 0, 0, 0, 1, -6, 0, 3, 0],
  [0, -1, 1, 0, 0, 5, 0, 0, 0],
  [-2, -1, 0, 2, 1, -5, 0, 3, 0],
  [-2, 0, 0, 0, 1, -5, 0, 3, 0],
  [0, 0, 2, 2, 1, -5, 0, 3, 0],
  [-2, 0, 2, 0, 1, 4, 0, 0, 0],
  [-2, 1, 0, 2, 1, 4, 0, 0, 0],
  [0, 0, 1, -2, 0, 4, 0, 0, 0],
  [-1, 0, 1, 0, 0, -4, 0, 0, 0],
  [-2, 1, 0, 0, 0, -4, 0, 0, 0],
  [1, 0, 0, 0, 0, -4, 0, 0, 0],
  [0, 0, 1, 2, 0, 3, 0, 0, 0],
  [0, 0, -2, 2, 2, -3, 0, 0, 0],
  [-1, -1, 1, 0, 0, -3, 0, 0, 0],
  [0, 1, 1, 0, 0, -3, 0, 0, 0],
  [0, -1, 1, 2, 2, -3, 0, 0, 0],
  [2, -1, -1, 2, 2, -3, 0, 0, 0],
  [0, 0, 3, 2, 2, -3, 0, 0, 0],
  [2, -1, 0, 2, 2, -3, 0, 0, 0]
];
function meanObliquityDeg(T) {
  const U = T / 100;
  const arcsec = 84381.448 - 4680.93 * U - 1.55 * U ** 2 + 1999.25 * U ** 3 - 51.38 * U ** 4 - 249.67 * U ** 5 - 39.05 * U ** 6 + 7.12 * U ** 7 + 27.87 * U ** 8 + 5.79 * U ** 9 + 2.45 * U ** 10;
  return arcsec / 3600;
}
function computeNutation(T) {
  const D = 297.85036 + 445267.11148 * T - 19142e-7 * T * T + T ** 3 / 189474;
  const M = 357.52772 + 35999.05034 * T - 1603e-7 * T * T - T ** 3 / 3e5;
  const Mp = 134.96298 + 477198.867398 * T + 86972e-7 * T * T + T ** 3 / 56250;
  const F = 93.27191 + 483202.017538 * T - 36825e-7 * T * T + T ** 3 / 327270;
  const Omega = 125.04452 - 1934.136261 * T + 20708e-7 * T * T + T ** 3 / 45e4;
  let sumPsi = 0;
  let sumEps = 0;
  for (let i = 0; i < NUTATION_TERMS.length; i++) {
    const [d, m, mp, f, o, sp0, sp1, ce0, ce1] = NUTATION_TERMS[i];
    const argRad = (d * D + m * M + mp * Mp + f * F + o * Omega) * DEG_TO_RAD;
    if (sp0 !== 0 || sp1 !== 0) {
      sumPsi += (sp0 + sp1 * T) * Math.sin(argRad);
    }
    if (ce0 !== 0 || ce1 !== 0) {
      sumEps += (ce0 + ce1 * T) * Math.cos(argRad);
    }
  }
  const deltaPsiArcsec = sumPsi * 1e-4;
  const deltaEpsilonArcsec = sumEps * 1e-4;
  return {
    deltaPsiArcsec,
    deltaEpsilonArcsec,
    deltaPsiDeg: deltaPsiArcsec / 3600,
    deltaEpsilonDeg: deltaEpsilonArcsec / 3600
  };
}
function gmstDeg(jdUt1) {
  const T = julianCenturies(jdUt1);
  const theta0 = 280.46061837 + 360.98564736629 * (jdUt1 - 2451545) + 387933e-9 * T * T - T * T * T / 3871e4;
  return normalizeDeg(theta0);
}
function computeEarthRotation(jdUt1, jdTt) {
  const T = julianCenturies(jdTt);
  const eps0 = meanObliquityDeg(T);
  const nut = computeNutation(T);
  const trueEps = eps0 + nut.deltaEpsilonDeg;
  const gmst = gmstDeg(jdUt1);
  const eqEquinoxesArcsec = nut.deltaPsiArcsec * Math.cos(trueEps * DEG_TO_RAD);
  const gast = normalizeDeg(gmst + eqEquinoxesArcsec / 3600);
  return {
    meanObliquityDeg: eps0,
    trueObliquityDeg: trueEps,
    nutationPsiArcsec: nut.deltaPsiArcsec,
    nutationEpsArcsec: nut.deltaEpsilonArcsec,
    gmstDeg: gmst,
    gastDeg: gast,
    equationOfEquinoxesArcsec: eqEquinoxesArcsec
  };
}
function localSiderealTimeDeg(jdUt1, jdTt, longitudeDeg) {
  const rot = computeEarthRotation(jdUt1, jdTt);
  return normalizeDeg(rot.gastDeg + longitudeDeg);
}

// src/engine/math/solar.ts
function computeSolarApparentLongitude(jdTt) {
  const T = julianCenturies(jdTt);
  const L0 = normalizeDeg(280.4664567 + 36000.76982779 * T + 3032028e-10 * T * T);
  const M = normalizeDeg(357.5291092 + 35999.0502909 * T - 1536e-7 * T * T);
  const Mrad = M * DEG_TO_RAD;
  const C = (1.914602 - 4817e-6 * T - 14e-6 * T * T) * Math.sin(Mrad) + (0.019993 - 101e-6 * T) * Math.sin(2 * Mrad) + 289e-6 * Math.sin(3 * Mrad);
  const A1 = (119.75 + 131.849 * T) * DEG_TO_RAD;
  const A2 = (53.09 + 479264.29 * T) * DEG_TO_RAD;
  const A3 = (313.45 + 481266.484 * T) * DEG_TO_RAD;
  const pertDeg = (1.566 * Math.sin(A1) + 1.008 * Math.sin(A2) + 1.989 * Math.sin(A3)) / 3600;
  const trueLon = L0 + C + pertDeg;
  const e = 0.016708634 - 42037e-9 * T - 1267e-10 * T * T;
  const nuRad = (M + C) * DEG_TO_RAD;
  const R = 1.000001018 * (1 - e * e) / (1 + e * Math.cos(nuRad));
  const nut = computeNutation(T);
  const aberrationDeg = -20.4898 / (3600 * R);
  return normalizeDeg(trueLon + nut.deltaPsiDeg + aberrationDeg);
}
function computeSolarPosition(jdTt) {
  const T = julianCenturies(jdTt);
  const L0 = normalizeDeg(280.4664567 + 36000.76982779 * T + 3032028e-10 * T * T);
  const M = normalizeDeg(357.5291092 + 35999.0502909 * T - 1536e-7 * T * T);
  const Mrad = M * DEG_TO_RAD;
  const e = 0.016708634 - 42037e-9 * T - 1267e-10 * T * T;
  const C = (1.914602 - 4817e-6 * T - 14e-6 * T * T) * Math.sin(Mrad) + (0.019993 - 101e-6 * T) * Math.sin(2 * Mrad) + 289e-6 * Math.sin(3 * Mrad);
  const trueLon = normalizeDeg(L0 + C);
  const nuRad = (M + C) * DEG_TO_RAD;
  const R = 1.000001018 * (1 - e * e) / (1 + e * Math.cos(nuRad));
  const A1 = (119.75 + 131.849 * T) * DEG_TO_RAD;
  const A2 = (53.09 + 479264.29 * T) * DEG_TO_RAD;
  const A3 = (313.45 + 481266.484 * T) * DEG_TO_RAD;
  const pertDeg = (1.566 * Math.sin(A1) + 1.008 * Math.sin(A2) + 1.989 * Math.sin(A3)) / 3600;
  const nut = computeNutation(T);
  const aberrationDeg = -20.4898 / (3600 * R);
  const apparentLongitudeDeg = normalizeDeg(
    trueLon + pertDeg + nut.deltaPsiDeg + aberrationDeg
  );
  const F_moon = (93.272095 + 483202.0175233 * T) * DEG_TO_RAD;
  const latArcsec = 0.576 * Math.sin(F_moon) + 0.16 * Math.sin((193 + 35999 * T) * DEG_TO_RAD);
  const latitudeDeg = latArcsec / 3600;
  const h = 1 / 24;
  const lonPlus = computeSolarApparentLongitude(jdTt + h);
  const lonMinus = computeSolarApparentLongitude(jdTt - h);
  let dLon = lonPlus - lonMinus;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const speedDegPerDay = dLon / (2 * h);
  return {
    jdTt,
    meanLongitudeDeg: L0,
    meanAnomalyDeg: M,
    eccentricity: e,
    equationOfCenterDeg: C,
    trueLongitudeDeg: trueLon,
    apparentLongitudeDeg,
    latitudeDeg,
    radiusVectorAu: R,
    angularSemidiameterDeg: 959.63 / (3600 * R),
    speedDegPerDay,
    modelPrecision: '\xB10.001\xB0 (\xB13.6") over 1900\u20132100 (Meeus/VSOP87 truncated)'
  };
}

// src/engine/math/lunar.ts
var LUNAR_LR_TERMS = [
  [0, 0, 1, 0, 6288774, -20905355],
  [2, 0, -1, 0, 1274027, -3699111],
  [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925],
  [0, 1, 0, 0, -185116, 48888],
  [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158],
  [2, -1, -1, 0, 57066, -152138],
  [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586],
  [0, 1, -1, 0, -40923, -129620],
  [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755],
  [2, 0, 0, -2, 15327, 10321],
  [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661],
  [4, 0, -1, 0, 10675, -34782],
  [0, 0, 3, 0, 10034, -23210],
  [4, 0, -2, 0, 8548, -21636],
  [2, 1, -1, 0, -7888, 24208],
  [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379],
  [1, 1, 0, 0, 4987, -16675],
  [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445],
  [4, 0, 0, 0, 3861, -11650],
  [2, 0, -3, 0, 3665, 14403],
  [0, 1, -2, 0, -2689, -7003],
  [2, 0, -1, 2, -2602, 0],
  [2, -1, -2, 0, 2390, 10056],
  [1, 0, 1, 0, -2348, 6322],
  [2, -2, 0, 0, 2236, -9884],
  [0, 1, 2, 0, -2120, 5751],
  [0, 2, 0, 0, -2069, 0],
  [2, -2, -1, 0, 2048, -4950],
  [2, 0, 1, -2, -1773, 4130],
  [2, 0, 0, 2, -1595, 0],
  [4, -1, -1, 0, 1215, -3958],
  [0, 0, 2, 2, -1110, 0],
  [3, 0, -1, 0, -892, 3258],
  [2, 1, 1, 0, -810, 2616],
  [4, -1, -2, 0, 759, -1897],
  [0, 2, -1, 0, -713, -2117],
  [2, 2, -1, 0, -700, 2354],
  [2, 1, -2, 0, 691, 0],
  [2, -1, 0, -2, 596, 0],
  [4, 0, 1, 0, 549, -1423],
  [0, 0, 4, 0, 537, -1117],
  [4, -1, 0, 0, 520, -1571],
  [1, 0, -2, 0, -487, -1739],
  [2, 1, 0, -2, -399, 0],
  [0, 0, 2, -2, -381, -4421],
  [1, 1, 1, 0, 351, 0],
  [3, 0, -2, 0, -340, 0],
  [4, 0, -3, 0, 330, 0],
  [2, -1, 2, 0, 327, 0],
  [0, 2, 1, 0, -323, 1165],
  [1, 1, -1, 0, 299, 0],
  [2, 0, 3, 0, 294, 0],
  [2, 0, -1, -2, 0, 8752]
];
var LUNAR_B_TERMS = [
  [0, 0, 0, 1, 5128122],
  [0, 0, 1, 1, 280602],
  [0, 0, 1, -1, 277693],
  [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413],
  [2, 0, -1, -1, 46271],
  [2, 0, 0, 1, 32573],
  [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266],
  [0, 0, 2, -1, 8822],
  [2, -1, 0, -1, 8216],
  [2, 0, -2, -1, 4324],
  [2, 0, 1, 1, 4200],
  [2, 1, 0, -1, -3359],
  [2, -1, -1, 1, 2463],
  [2, -1, 0, 1, 2211],
  [2, -1, -1, -1, 2065],
  [0, 1, -1, -1, -1870],
  [4, 0, -1, -1, 1828],
  [0, 1, 0, 1, -1794],
  [0, 0, 0, 3, -1749],
  [0, 1, -1, 1, -1565],
  [1, 0, 0, 1, -1491],
  [0, 1, 1, 1, -1475],
  [0, 1, 1, -1, -1410],
  [0, 1, 0, -1, -1344],
  [1, 0, 0, -1, -1335],
  [0, 0, 3, 1, 1107],
  [4, 0, 0, -1, 1021],
  [4, 0, -1, 1, 833],
  [0, 0, 1, -3, 777],
  [4, 0, -2, 1, 671],
  [2, 0, 0, -3, 607],
  [2, 0, 2, -1, 596],
  [2, -1, 1, -1, 491],
  [2, 0, -2, 1, -451],
  [0, 0, 3, -1, 439],
  [2, 0, 2, 1, 422],
  [2, 0, -3, -1, 421],
  [2, 1, -1, 1, -366],
  [2, 1, 0, 1, -351],
  [4, 0, 0, 1, 331],
  [2, -1, 1, 1, 315],
  [2, -2, 0, -1, 302],
  [0, 0, 1, 3, -283],
  [2, 1, 1, -1, -229],
  [1, 1, 0, -1, 223],
  [1, 1, 0, 1, 223],
  [0, 1, -2, -1, -220],
  [2, 1, -1, -1, -220],
  [1, 0, 1, 1, -185],
  [2, -1, -2, -1, 181],
  [0, 1, 2, 1, -177],
  [4, 0, -2, -1, 176],
  [4, -1, -1, -1, 166],
  [1, 0, 1, -1, -164],
  [4, 0, 1, -1, 132],
  [1, 0, -1, -1, -119],
  [4, -1, 0, -1, 115],
  [2, -2, 0, 1, 107]
];
function fundamentalMoonArguments(T) {
  const Lp = normalizeDeg(
    218.3164477 + 481267.88123421 * T - 15786e-7 * T * T + T ** 3 / 538841 - T ** 4 / 65194e3
  );
  const D = normalizeDeg(
    297.8501921 + 445267.1114034 * T - 18819e-7 * T * T + T ** 3 / 545868 - T ** 4 / 113065e3
  );
  const M = normalizeDeg(
    357.5291092 + 35999.0502909 * T - 1536e-7 * T * T + T ** 3 / 2449e4
  );
  const Mp = normalizeDeg(
    134.9633964 + 477198.8675055 * T + 87414e-7 * T * T + T ** 3 / 69699 - T ** 4 / 14712e3
  );
  const F = normalizeDeg(
    93.272095 + 483202.0175233 * T - 36539e-7 * T * T - T ** 3 / 3526e3 + T ** 4 / 86331e4
  );
  const A1 = normalizeDeg(119.75 + 131.849 * T);
  const A2 = normalizeDeg(53.09 + 479264.29 * T);
  const A3 = normalizeDeg(313.45 + 481266.484 * T);
  const E = 1 - 2516e-6 * T - 74e-7 * T * T;
  return { Lp, D, M, Mp, F, A1, A2, A3, E };
}
function computeLunarApparentLongitude(jdTt) {
  const T = julianCenturies(jdTt);
  const { Lp, D, M, Mp, F, A1, A2, E } = fundamentalMoonArguments(T);
  let sumL = 0;
  for (let i = 0; i < LUNAR_LR_TERMS.length; i++) {
    const [d, m, mp, f, sl] = LUNAR_LR_TERMS[i];
    if (sl === 0) continue;
    const arg = (d * D + m * M + mp * Mp + f * F) * DEG_TO_RAD;
    let factor = 1;
    const absM = Math.abs(m);
    if (absM === 1) factor = E;
    else if (absM === 2) factor = E * E;
    sumL += sl * factor * Math.sin(arg);
  }
  sumL += 3958 * Math.sin(A1 * DEG_TO_RAD) + 1962 * Math.sin((Lp - F) * DEG_TO_RAD) + 318 * Math.sin(A2 * DEG_TO_RAD);
  const nut = computeNutation(T);
  return normalizeDeg(Lp + sumL / 1e6 + nut.deltaPsiDeg);
}
function computeLunarNodes(jdTt) {
  const T = julianCenturies(jdTt);
  const meanNode = normalizeDeg(
    125.0445479 - 1934.1362891 * T + 20754e-7 * T * T + T ** 3 / 467441 - T ** 4 / 60616e3
  );
  const { D, M, Mp, F } = fundamentalMoonArguments(T);
  const trueNodeDelta = -1.4979 * Math.sin(2 * (D - F) * DEG_TO_RAD) - 0.15 * Math.sin(M * DEG_TO_RAD) - 0.1226 * Math.sin(2 * D * DEG_TO_RAD) + 0.1176 * Math.sin(2 * F * DEG_TO_RAD) - 0.0801 * Math.sin(2 * (Mp - F) * DEG_TO_RAD);
  const nut = computeNutation(T);
  return {
    meanNodeDeg: normalizeDeg(meanNode + nut.deltaPsiDeg),
    trueNodeDeg: normalizeDeg(meanNode + trueNodeDelta + nut.deltaPsiDeg)
  };
}
function computeLunarPosition(jdTt) {
  const T = julianCenturies(jdTt);
  const { Lp, D, M, Mp, F, A1, A2, A3, E } = fundamentalMoonArguments(T);
  let sumL = 0;
  let sumR = 0;
  for (let i = 0; i < LUNAR_LR_TERMS.length; i++) {
    const [d, m, mp, f, sl, sr] = LUNAR_LR_TERMS[i];
    const arg = (d * D + m * M + mp * Mp + f * F) * DEG_TO_RAD;
    let factor = 1;
    const absM = Math.abs(m);
    if (absM === 1) factor = E;
    else if (absM === 2) factor = E * E;
    if (sl !== 0) sumL += sl * factor * Math.sin(arg);
    if (sr !== 0) sumR += sr * factor * Math.cos(arg);
  }
  sumL += 3958 * Math.sin(A1 * DEG_TO_RAD) + 1962 * Math.sin((Lp - F) * DEG_TO_RAD) + 318 * Math.sin(A2 * DEG_TO_RAD);
  let sumB = 0;
  for (let i = 0; i < LUNAR_B_TERMS.length; i++) {
    const [d, m, mp, f, sb] = LUNAR_B_TERMS[i];
    const arg = (d * D + m * M + mp * Mp + f * F) * DEG_TO_RAD;
    let factor = 1;
    const absM = Math.abs(m);
    if (absM === 1) factor = E;
    else if (absM === 2) factor = E * E;
    sumB += sb * factor * Math.sin(arg);
  }
  sumB += -2235 * Math.sin(Lp * DEG_TO_RAD) + 382 * Math.sin(A3 * DEG_TO_RAD) + 175 * Math.sin((A1 - F) * DEG_TO_RAD) + 175 * Math.sin((A1 + F) * DEG_TO_RAD) + 127 * Math.sin((Lp - Mp) * DEG_TO_RAD) - 115 * Math.sin((Lp + Mp) * DEG_TO_RAD);
  const nut = computeNutation(T);
  const apparentLongitudeDeg = normalizeDeg(Lp + sumL / 1e6 + nut.deltaPsiDeg);
  const latitudeDeg = sumB / 1e6;
  const distanceKm = 385000.56 + sumR / 1e3;
  const horizontalParallaxDeg = Math.asin(Math.min(1, 6378.14 / distanceKm)) * RAD_TO_DEG;
  const angularSemidiameterDeg = 0.272481 * horizontalParallaxDeg;
  const nodes = computeLunarNodes(jdTt);
  const sunLon = computeSolarApparentLongitude(jdTt);
  const elongationDeg = normalizeDeg(apparentLongitudeDeg - sunLon);
  const cosD = Math.cos(elongationDeg * DEG_TO_RAD) * Math.cos(latitudeDeg * DEG_TO_RAD);
  const phaseAngleDeg = Math.acos(Math.max(-1, Math.min(1, cosD))) * RAD_TO_DEG;
  const illuminatedFraction = (1 - Math.cos((180 - phaseAngleDeg) * DEG_TO_RAD)) / 2;
  const lunarAgeDays = elongationDeg / 360 * 29.530588853;
  const h = 1 / 24;
  const lonPlus = computeLunarApparentLongitude(jdTt + h);
  const lonMinus = computeLunarApparentLongitude(jdTt - h);
  let dLon = lonPlus - lonMinus;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const speedDegPerDay = dLon / (2 * h);
  return {
    jdTt,
    meanLongitudeDeg: Lp,
    apparentLongitudeDeg,
    latitudeDeg,
    distanceKm,
    horizontalParallaxDeg,
    angularSemidiameterDeg,
    meanAscendingNodeDeg: nodes.meanNodeDeg,
    trueAscendingNodeDeg: nodes.trueNodeDeg,
    meanDescendingNodeDeg: normalizeDeg(nodes.meanNodeDeg + 180),
    trueDescendingNodeDeg: normalizeDeg(nodes.trueNodeDeg + 180),
    elongationDeg,
    illuminatedFraction,
    lunarAgeDays,
    speedDegPerDay,
    modelPrecision: '\xB10.003\xB0 (\xB110") longitude, \xB10.0015\xB0 (\xB14") latitude (ELP-2000/82 60-term)'
  };
}

// src/engine/math/planets.ts
var ORBITAL_ELEMENTS = {
  mercury: {
    a0: 0.38709927,
    aDot: 37e-8,
    e0: 0.20563593,
    eDot: 1906e-8,
    i0: 7.00497902,
    iDot: -594749e-8,
    L0: 252.2503235,
    LDot: 149472.67411175,
    wBar0: 77.45779628,
    wBarDot: 0.16047689,
    O0: 48.33076593,
    ODot: -0.12534081
  },
  venus: {
    a0: 0.72333566,
    aDot: 39e-7,
    e0: 677672e-8,
    eDot: -4107e-8,
    i0: 3.39467605,
    iDot: -7889e-7,
    L0: 181.9790995,
    LDot: 58517.81538729,
    wBar0: 131.60246718,
    wBarDot: 268329e-8,
    O0: 76.67984255,
    ODot: -0.27769418
  },
  earth: {
    a0: 1.00000261,
    aDot: 562e-8,
    e0: 0.01671123,
    eDot: -4392e-8,
    i0: -1531e-8,
    iDot: -0.01294668,
    L0: 100.46457166,
    LDot: 35999.37244981,
    wBar0: 102.93768193,
    wBarDot: 0.32327364,
    O0: 0,
    ODot: 0
  },
  mars: {
    a0: 1.52371034,
    aDot: 1847e-8,
    e0: 0.0933941,
    eDot: 7882e-8,
    i0: 1.84969142,
    iDot: -813131e-8,
    L0: -4.55343205,
    LDot: 19140.30268499,
    wBar0: -23.94362959,
    wBarDot: 0.44441088,
    O0: 49.55953891,
    ODot: -0.29257343
  },
  jupiter: {
    a0: 5.202887,
    aDot: -11607e-8,
    e0: 0.04838624,
    eDot: -13253e-8,
    i0: 1.30439695,
    iDot: -183714e-8,
    L0: 34.39644051,
    LDot: 3034.74612775,
    wBar0: 14.72847983,
    wBarDot: 0.21252668,
    O0: 100.47390909,
    ODot: 0.20469106,
    b: -12452e-8,
    c: 0.0606406,
    s: -0.35635438,
    f: 38.35125
  },
  saturn: {
    a0: 9.53667594,
    aDot: -12506e-7,
    e0: 0.05386179,
    eDot: -50991e-8,
    i0: 2.48599187,
    iDot: 193609e-8,
    L0: 49.95424423,
    LDot: 1222.49362201,
    wBar0: 92.59887831,
    wBarDot: -0.41897216,
    O0: 113.66242448,
    ODot: -0.28867794,
    b: 25899e-8,
    c: -0.13434469,
    s: 0.87320147,
    f: 38.35125
  }
};
function solveKepler(Mrad, e) {
  let E = Mrad + e * Math.sin(Mrad) * (1 + e * Math.cos(Mrad));
  for (let i = 0; i < 15; i++) {
    const f = E - e * Math.sin(E) - Mrad;
    const fp = 1 - e * Math.cos(E);
    const dE = -f / fp;
    E += dE;
    if (Math.abs(dE) < 1e-12) break;
  }
  return E;
}
function heliocentricXYZ(body, jdTt) {
  const T = julianCenturies(jdTt);
  const el = ORBITAL_ELEMENTS[body];
  const a = el.a0 + el.aDot * T;
  const e = el.e0 + el.eDot * T;
  const inc = (el.i0 + el.iDot * T) * DEG_TO_RAD;
  const L = el.L0 + el.LDot * T;
  const wBar = el.wBar0 + el.wBarDot * T;
  const O = (el.O0 + el.ODot * T) * DEG_TO_RAD;
  const omega = (wBar - (el.O0 + el.ODot * T)) * DEG_TO_RAD;
  let Mdeg = L - wBar;
  if (el.b !== void 0 && el.c !== void 0 && el.s !== void 0 && el.f !== void 0) {
    Mdeg += el.b * T * T + el.c * Math.cos(el.f * T * DEG_TO_RAD) + el.s * Math.sin(el.f * T * DEG_TO_RAD);
  }
  Mdeg = normalizeDeg(Mdeg);
  const Mrad = (Mdeg > 180 ? Mdeg - 360 : Mdeg) * DEG_TO_RAD;
  const E = solveKepler(Mrad, e);
  const xOrb = a * (Math.cos(E) - e);
  const yOrb = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cosO = Math.cos(O);
  const sinO = Math.sin(O);
  const cosW = Math.cos(omega);
  const sinW = Math.sin(omega);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);
  const x = (cosO * cosW - sinO * sinW * cosI) * xOrb + (-cosO * sinW - sinO * cosW * cosI) * yOrb;
  const y = (sinO * cosW + cosO * sinW * cosI) * xOrb + (-sinO * sinW + cosO * cosW * cosI) * yOrb;
  const z = sinW * sinI * xOrb + cosW * sinI * yOrb;
  const helioLonDeg = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);
  return { x, y, z, helioLonDeg };
}
function precessEclipticFromJ2000(lonJ2000Deg, latJ2000Deg, T) {
  const pA = (5028.796195 * T + 1.1054348 * T * T + 7964e-8 * T ** 3) / 3600;
  const pi = (47.0029 * T - 0.03302 * T * T) / 3600;
  const Pi = (174.876384 - 869.8089 * T / 3600) * DEG_TO_RAD;
  const lam = lonJ2000Deg * DEG_TO_RAD;
  const bet = latJ2000Deg * DEG_TO_RAD;
  const piRad = pi * DEG_TO_RAD;
  const dLon = pA + pi * Math.sin(Pi - lam) * Math.tan(bet) / 1;
  const dLat = -pi * Math.cos(Pi - lam);
  return {
    lonDeg: normalizeDeg(lonJ2000Deg + dLon),
    latDeg: bet * RAD_TO_DEG + dLat + piRad * 0
  };
}
function computePlanetCore(key, jdTt) {
  const earth = heliocentricXYZ("earth", jdTt);
  let tauDays = 0;
  let px = 0;
  let py = 0;
  let pz = 0;
  let helioLon = 0;
  let dist = 1;
  for (let pass = 0; pass < 2; pass++) {
    const p = heliocentricXYZ(key, jdTt - tauDays);
    px = p.x - earth.x;
    py = p.y - earth.y;
    pz = p.z - earth.z;
    helioLon = p.helioLonDeg;
    dist = Math.hypot(px, py, pz);
    tauDays = 0.0057755183 * dist;
  }
  const lonJ2000 = normalizeDeg(Math.atan2(py, px) * RAD_TO_DEG);
  const latJ2000 = Math.atan2(pz, Math.hypot(px, py)) * RAD_TO_DEG;
  const T = julianCenturies(jdTt);
  const precessed = precessEclipticFromJ2000(lonJ2000, latJ2000, T);
  const nut = computeNutation(T);
  const LsunMean = (280.46646 + 36000.76983 * T) * DEG_TO_RAD;
  const aberrDeg = -20.4898 / 3600 * Math.cos(LsunMean - precessed.lonDeg * DEG_TO_RAD);
  return {
    apparentLongitudeDeg: normalizeDeg(precessed.lonDeg + nut.deltaPsiDeg + aberrDeg),
    latitudeDeg: precessed.latDeg,
    distanceAu: dist,
    heliocentricLongitudeDeg: helioLon
  };
}
function computePlanetPosition(key, jdTt) {
  const core = computePlanetCore(key, jdTt);
  const h = 1 / 24;
  const pPlus = computePlanetCore(key, jdTt + h);
  const pMinus = computePlanetCore(key, jdTt - h);
  let dLon = pPlus.apparentLongitudeDeg - pMinus.apparentLongitudeDeg;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const speedDegPerDay = dLon / (2 * h);
  const stationaryThreshold = key === "mercury" || key === "venus" ? 0.05 : key === "mars" ? 0.02 : 5e-3;
  const precisionMap = {
    mercury: '\xB10.015\xB0 (\xB150") over 1900\u20132050 (Standish JPL Keplerian + light-time)',
    venus: '\xB10.012\xB0 (\xB145") over 1900\u20132050 (Standish JPL Keplerian + light-time)',
    mars: '\xB10.018\xB0 (\xB165") over 1900\u20132050 (Standish JPL Keplerian + light-time)',
    jupiter: '\xB10.030\xB0 (\xB1100") over 1900\u20132050 (Standish JPL + Great Inequality)',
    saturn: '\xB10.035\xB0 (\xB1120") over 1900\u20132050 (Standish JPL + Great Inequality)'
  };
  return {
    key,
    jdTt,
    apparentLongitudeDeg: core.apparentLongitudeDeg,
    latitudeDeg: core.latitudeDeg,
    distanceAu: core.distanceAu,
    heliocentricLongitudeDeg: core.heliocentricLongitudeDeg,
    speedDegPerDay,
    isRetrograde: speedDegPerDay < 0,
    isStationary: Math.abs(speedDegPerDay) < stationaryThreshold,
    modelPrecision: precisionMap[key]
  };
}
function computePlanetLongitude(key, jdTt) {
  return computePlanetCore(key, jdTt).apparentLongitudeDeg;
}

// src/engine/math/rootFinding.ts
function findRootBrent(fn, a, b, tolX = 1e-8, maxIter = 64) {
  let xa = a;
  let xb = b;
  let fa = fn(xa);
  let fb = fn(xb);
  if (Math.abs(fa) <= 1e-13) return xa;
  if (Math.abs(fb) <= 1e-13) return xb;
  if (fa * fb > 0) return null;
  let xc = xa;
  let fc = fa;
  let d = xb - xa;
  let e = d;
  for (let iter = 0; iter < maxIter; iter++) {
    if (fb * fc > 0) {
      xc = xa;
      fc = fa;
      d = xb - xa;
      e = d;
    }
    if (Math.abs(fc) < Math.abs(fb)) {
      xa = xb;
      xb = xc;
      xc = xa;
      fa = fb;
      fb = fc;
      fc = fa;
    }
    const tol = 2 * Number.EPSILON * Math.abs(xb) + 0.5 * tolX;
    const xm = 0.5 * (xc - xb);
    if (Math.abs(xm) <= tol || Math.abs(fb) <= 1e-13) {
      return xb;
    }
    if (Math.abs(e) >= tol && Math.abs(fa) > Math.abs(fb)) {
      const s = fb / fa;
      let p;
      let q;
      if (xa === xc) {
        p = 2 * xm * s;
        q = 1 - s;
      } else {
        const q1 = fa / fc;
        const r = fb / fc;
        p = s * (2 * xm * q1 * (q1 - r) - (xb - xa) * (r - 1));
        q = (q1 - 1) * (r - 1) * (s - 1);
      }
      if (p > 0) q = -q;
      p = Math.abs(p);
      const min1 = 3 * xm * q - Math.abs(tol * q);
      const min2 = Math.abs(e * q);
      if (2 * p < (min1 < min2 ? min1 : min2)) {
        e = d;
        d = p / q;
      } else {
        d = xm;
        e = d;
      }
    } else {
      d = xm;
      e = d;
    }
    xa = xb;
    fa = fb;
    if (Math.abs(d) > tol) {
      xb += d;
    } else {
      xb += xm >= 0 ? tol : -tol;
    }
    fb = fn(xb);
  }
  return xb;
}
function findNextAngleCrossing(angleFn, targetDeg, startJd, maxSearchDays, stepDays = 0.05, tolDays = 1e-7) {
  const err = (jd) => normalizeSignedDeg(angleFn(jd) - targetDeg);
  let t0 = startJd;
  let v0 = err(t0);
  const endJd = startJd + maxSearchDays;
  while (t0 < endJd) {
    const t1 = Math.min(t0 + stepDays, endJd);
    const v1 = err(t1);
    if (v0 * v1 <= 0 && Math.abs(v1 - v0) < 90) {
      const root = findRootBrent(err, t0, t1, tolDays);
      if (root !== null) return root;
    }
    t0 = t1;
    v0 = v1;
  }
  return null;
}
function findPrevAngleCrossing(angleFn, targetDeg, startJd, maxSearchDays, stepDays = 0.05, tolDays = 1e-7) {
  const err = (jd) => normalizeSignedDeg(angleFn(jd) - targetDeg);
  let t1 = startJd;
  let v1 = err(t1);
  const minJd = startJd - maxSearchDays;
  while (t1 > minJd) {
    const t0 = Math.max(t1 - stepDays, minJd);
    const v0 = err(t0);
    if (v0 * v1 <= 0 && Math.abs(v1 - v0) < 90) {
      const root = findRootBrent(err, t0, t1, tolDays);
      if (root !== null) return root;
    }
    t1 = t0;
    v1 = v0;
  }
  return null;
}
function findAllGridCrossings(angleFn, gridSpanDeg, totalDivisions, startJd, endJd, scanStepDays = 1 / 48) {
  const results = [];
  const getIndex = (deg) => Math.floor((deg % 360 + 360) % 360 / gridSpanDeg) % totalDivisions;
  let t0 = startJd;
  let a0 = angleFn(t0);
  let idx0 = getIndex(a0);
  while (t0 < endJd) {
    const t1 = Math.min(t0 + scanStepDays, endJd);
    const a1 = angleFn(t1);
    const idx1 = getIndex(a1);
    if (idx1 !== idx0) {
      const delta = normalizeSignedDeg(a1 - a0);
      const stepCount = Math.max(
        1,
        Math.min(
          totalDivisions,
          delta >= 0 ? (idx1 - idx0 + totalDivisions) % totalDivisions : (idx0 - idx1 + totalDivisions) % totalDivisions
        )
      );
      for (let s = 0; s < stepCount; s++) {
        const fromIdx = delta >= 0 ? (idx0 + s) % totalDivisions : (idx0 - s + totalDivisions) % totalDivisions;
        const toIdx = delta >= 0 ? (fromIdx + 1) % totalDivisions : (fromIdx - 1 + totalDivisions) % totalDivisions;
        const boundaryIdx = delta >= 0 ? toIdx : fromIdx;
        const boundaryDeg = boundaryIdx * gridSpanDeg % 360;
        const root = findRootBrent(
          (jd) => normalizeSignedDeg(angleFn(jd) - boundaryDeg),
          t0,
          t1,
          1e-7
        );
        if (root !== null && root >= startJd && root <= endJd) {
          results.push({ jd: root, fromIndex: fromIdx, toIndex: toIdx, boundaryDeg });
        }
      }
    }
    t0 = t1;
    a0 = a1;
    idx0 = idx1;
  }
  results.sort((a, b) => a.jd - b.jd);
  return results;
}

// src/engine/math/timeScales.ts
function computeDeltaT(decimalYear) {
  const y = decimalYear;
  if (y >= 2017 && y <= 2030) {
    const t = y - 2020;
    const dt = 69.184 + 0.08 * t;
    return {
      deltaTSeconds: dt,
      uncertaintySeconds: 0.9,
      taiMinusUtcSeconds: 37,
      model: "IERS-Calibrated Modern Plateau + Espenak-Meeus Hybrid (2017\u20132030)"
    };
  }
  if (y >= 2005 && y < 2017) {
    const t = y - 2e3;
    return {
      deltaTSeconds: 62.92 + 0.32217 * t + 5589e-6 * t * t,
      uncertaintySeconds: 1,
      taiMinusUtcSeconds: y >= 2015.5 ? 36 : y >= 2012.5 ? 35 : y >= 2009 ? 34 : y >= 2006 ? 33 : 32,
      model: "Espenak-Meeus Polynomial (2005\u20132017)"
    };
  }
  if (y >= 2030 && y <= 2050) {
    const t = y - 2e3;
    return {
      deltaTSeconds: 62.92 + 0.32217 * t + 5589e-6 * t * t,
      uncertaintySeconds: 4,
      taiMinusUtcSeconds: 37,
      model: "Espenak-Meeus Extrapolation (2030\u20132050)"
    };
  }
  if (y > 2050 && y <= 2150) {
    const u2 = (y - 1820) / 100;
    return {
      deltaTSeconds: -20 + 32 * u2 * u2 - 0.5628 * (2150 - y),
      uncertaintySeconds: 20,
      taiMinusUtcSeconds: 37,
      model: "Espenak-Meeus Long-Term Secular Extrapolation (2050\u20132150)"
    };
  }
  if (y >= 1986 && y < 2005) {
    const t = y - 2e3;
    const dt = 63.86 + 0.3345 * t - 0.060374 * t * t + 17275e-7 * t ** 3 + 651814e-9 * t ** 4 + 2373599e-11 * t ** 5;
    return {
      deltaTSeconds: dt,
      uncertaintySeconds: 0.5,
      taiMinusUtcSeconds: 32,
      model: "Espenak-Meeus Polynomial (1986\u20132005)"
    };
  }
  if (y >= 1961 && y < 1986) {
    const t = y - 1975;
    return {
      deltaTSeconds: 45.45 + 1.067 * t - t * t / 260 - t ** 3 / 718,
      uncertaintySeconds: 0.5,
      taiMinusUtcSeconds: 10,
      model: "Espenak-Meeus Polynomial (1961\u20131986)"
    };
  }
  if (y >= 1900 && y < 1961) {
    const t = y - 1900;
    const dt = -0.02 + 0.29747 * t - 0.025184 * t * t + 18113e-8 * t ** 3 - 747e-9 * t ** 4;
    return {
      deltaTSeconds: dt,
      uncertaintySeconds: 1,
      taiMinusUtcSeconds: 0,
      model: "Espenak-Meeus Historical Polynomial (1900\u20131961)"
    };
  }
  const u = (y - 1820) / 100;
  return {
    deltaTSeconds: -20 + 32 * u * u,
    uncertaintySeconds: 120,
    taiMinusUtcSeconds: 0,
    model: "Morrison-Stephenson Parabolic Secular Model"
  };
}
function jdUtcToTt(jdUtc) {
  const date = jdToDate(jdUtc);
  const deltaT = computeDeltaT(dateToDecimalYear(date));
  return {
    jdTt: jdUtc + deltaT.deltaTSeconds / 86400,
    deltaT
  };
}
function getTimezoneOffsetMinutes(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).formatToParts(date);
    const get = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    let hour = get("hour");
    if (hour === 24) hour = 0;
    const tzUtcMs = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      hour,
      get("minute"),
      get("second")
    );
    const utcSecMs = Math.floor(date.getTime() / 1e3) * 1e3;
    return Math.round((tzUtcMs - utcSecMs) / 6e4);
  } catch {
    return 330;
  }
}
function localDateTimeToUtcDate(dateStr, timeStr, timeZone) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const timeParts = timeStr.split(":").map(Number);
  const hour = timeParts[0] || 0;
  const minute = timeParts[1] || 0;
  const second = timeParts[2] || 0;
  const guessUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  const offset1 = getTimezoneOffsetMinutes(guessUtc, timeZone);
  const candidate = new Date(guessUtc.getTime() - offset1 * 6e4);
  const offset2 = getTimezoneOffsetMinutes(candidate, timeZone);
  if (offset2 !== offset1) {
    return new Date(guessUtc.getTime() - offset2 * 6e4);
  }
  return candidate;
}
function formatInTimezone(date, timeZone, includeSeconds = true) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: includeSeconds ? "2-digit" : void 0,
      hour12: false
    }).formatToParts(date);
    const get = (t) => parts.find((p) => p.type === t)?.value ?? "00";
    const hour = get("hour") === "24" ? "00" : get("hour");
    const base = `${get("year")}-${get("month")}-${get("day")} ${hour}:${get("minute")}`;
    return includeSeconds ? `${base}:${get("second")}` : base;
  } catch {
    return date.toISOString().replace("T", " ").slice(0, includeSeconds ? 19 : 16);
  }
}
function getLocalDateString(date, timeZone) {
  return formatInTimezone(date, timeZone, false).slice(0, 10);
}
function buildTimeScaleSnapshot(date, timeZone) {
  const jdUtc = dateToJD(date);
  const { jdTt, deltaT } = jdUtcToTt(jdUtc);
  return {
    isoUtc: date.toISOString(),
    localFormatted: formatInTimezone(date, timeZone, true),
    timeZone,
    utcOffsetMinutes: getTimezoneOffsetMinutes(date, timeZone),
    jdUtc,
    jdTt,
    mjdUtc: jdUtc - 24000005e-1,
    deltaTSeconds: deltaT.deltaTSeconds,
    deltaTUncertaintySeconds: deltaT.uncertaintySeconds,
    taiMinusUtcSeconds: deltaT.taiMinusUtcSeconds
  };
}
function getLocalMidnightUtc(dateStr, timeZone) {
  return localDateTimeToUtcDate(dateStr, "00:00:00", timeZone);
}

// src/engine/math/riseSet.ts
function formatDurationHMS(seconds) {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return "\u2014";
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor(total % 3600 / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}
function sunHorizontalAt(jdUtc, latDeg, lonDeg) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const sun = computeSolarPosition(jdTt);
  const rot = computeEarthRotation(jdUtc, jdTt);
  const eq = eclipticToEquatorial(sun.apparentLongitudeDeg, sun.latitudeDeg, rot.trueObliquityDeg);
  const lst = localSiderealTimeDeg(jdUtc, jdTt, lonDeg);
  return equatorialToHorizontal(eq.raDeg, eq.decDeg, lst, latDeg);
}
function moonHorizontalAt(jdUtc, latDeg, lonDeg) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const moon = computeLunarPosition(jdTt);
  const rot = computeEarthRotation(jdUtc, jdTt);
  const eq = eclipticToEquatorial(moon.apparentLongitudeDeg, moon.latitudeDeg, rot.trueObliquityDeg);
  const lst = localSiderealTimeDeg(jdUtc, jdTt, lonDeg);
  const hz = equatorialToHorizontal(eq.raDeg, eq.decDeg, lst, latDeg);
  const targetAltDeg = 0.7275 * moon.horizontalParallaxDeg - 34 / 60;
  return { ...hz, targetAltDeg };
}
function planetHorizontalAt(key, jdUtc, latDeg, lonDeg) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const pl = computePlanetPosition(key, jdTt);
  const rot = computeEarthRotation(jdUtc, jdTt);
  const eq = eclipticToEquatorial(pl.apparentLongitudeDeg, pl.latitudeDeg, rot.trueObliquityDeg);
  const lst = localSiderealTimeDeg(jdUtc, jdTt, lonDeg);
  return equatorialToHorizontal(eq.raDeg, eq.decDeg, lst, latDeg);
}
function findHorizonCrossingInWindow(altFn, fixedTargetAltDeg, direction, startJd, endJd, timeZone, steps = 48, pick = "first") {
  const dt = (endJd - startJd) / steps;
  const evalFn = (jd) => {
    const r = altFn(jd);
    const target = fixedTargetAltDeg !== null ? fixedTargetAltDeg : r.targetAlt ?? -0.5667;
    return r.altitudeDeg - target;
  };
  let prevJd = startJd;
  let prevVal = evalFn(prevJd);
  let minVal = prevVal;
  let maxVal = prevVal;
  let lastMatch = null;
  for (let i = 1; i <= steps; i++) {
    const currJd = startJd + i * dt;
    const currVal = evalFn(currJd);
    if (currVal < minVal) minVal = currVal;
    if (currVal > maxVal) maxVal = currVal;
    const isRising = direction === "rise" && prevVal < 0 && currVal >= 0;
    const isSetting = direction === "set" && prevVal > 0 && currVal <= 0;
    if (isRising || isSetting) {
      const rootJd = findRootBrent(evalFn, prevJd, currJd, 1e-7);
      if (rootJd !== null) {
        const d = jdToDate(rootJd);
        const hz = altFn(rootJd);
        const match = {
          status: "normal",
          utcIso: d.toISOString(),
          localFormatted: formatInTimezone(d, timeZone, true),
          jdUtc: rootJd,
          azimuthDeg: hz.azimuthDeg
        };
        if (pick === "first") return match;
        lastMatch = match;
      }
    }
    prevJd = currJd;
    prevVal = currVal;
  }
  if (lastMatch) return lastMatch;
  return {
    status: minVal >= 0 ? "always_above" : maxVal <= 0 ? "always_below" : "no_event_today",
    utcIso: null,
    localFormatted: null,
    jdUtc: null,
    azimuthDeg: null
  };
}
function findMeridianExtremum(altFn, kind, startJd, endJd, timeZone) {
  const steps = 48;
  const dt = (endJd - startJd) / steps;
  let bestJd = startJd;
  let bestAlt = altFn(startJd).altitudeDeg;
  for (let i = 1; i <= steps; i++) {
    const jd = startJd + i * dt;
    const alt = altFn(jd).altitudeDeg;
    if (kind === "max" && alt > bestAlt || kind === "min" && alt < bestAlt) {
      bestAlt = alt;
      bestJd = jd;
    }
  }
  let a = Math.max(startJd, bestJd - dt);
  let b = Math.min(endJd, bestJd + dt);
  const phi = (Math.sqrt(5) - 1) / 2;
  let x1 = b - phi * (b - a);
  let x2 = a + phi * (b - a);
  let f1 = altFn(x1).altitudeDeg;
  let f2 = altFn(x2).altitudeDeg;
  for (let iter = 0; iter < 32; iter++) {
    const pickLeft = kind === "max" ? f1 > f2 : f1 < f2;
    if (pickLeft) {
      b = x2;
      x2 = x1;
      f2 = f1;
      x1 = b - phi * (b - a);
      f1 = altFn(x1).altitudeDeg;
    } else {
      a = x1;
      x1 = x2;
      f1 = f2;
      x2 = a + phi * (b - a);
      f2 = altFn(x2).altitudeDeg;
    }
    if (Math.abs(b - a) < 1e-7) break;
  }
  const finalJd = 0.5 * (a + b);
  const hz = altFn(finalJd);
  const d = jdToDate(finalJd);
  return {
    status: "normal",
    utcIso: d.toISOString(),
    localFormatted: formatInTimezone(d, timeZone, true),
    jdUtc: finalJd,
    azimuthDeg: hz.azimuthDeg,
    altitudeDeg: hz.altitudeDeg
  };
}
function computeSunDayEvents(dateStr, latitudeDeg, longitudeDeg, timeZone) {
  const midnightUtc = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnightUtc);
  const endJd = startJd + 1;
  const sunFn = (jd) => sunHorizontalAt(jd, latitudeDeg, longitudeDeg);
  const sunrise = findHorizonCrossingInWindow(sunFn, -0.833333, "rise", startJd, endJd, timeZone);
  const sunset = findHorizonCrossingInWindow(sunFn, -0.833333, "set", startJd, endJd, timeZone);
  const civilDawn = findHorizonCrossingInWindow(sunFn, -6, "rise", startJd, endJd, timeZone);
  const civilDusk = findHorizonCrossingInWindow(sunFn, -6, "set", startJd, endJd, timeZone);
  const nauticalDawn = findHorizonCrossingInWindow(sunFn, -12, "rise", startJd, endJd, timeZone);
  const nauticalDusk = findHorizonCrossingInWindow(sunFn, -12, "set", startJd, endJd, timeZone);
  const astronomicalDawn = findHorizonCrossingInWindow(sunFn, -18, "rise", startJd, endJd, timeZone);
  const astronomicalDusk = findHorizonCrossingInWindow(sunFn, -18, "set", startJd, endJd, timeZone);
  const noon = findMeridianExtremum(sunFn, "max", startJd, endJd, timeZone);
  const midnight = findMeridianExtremum(sunFn, "min", startJd, endJd, timeZone);
  let dayLengthSeconds = null;
  let nightLengthSeconds = null;
  if (sunrise.jdUtc !== null && sunset.jdUtc !== null) {
    if (sunset.jdUtc >= sunrise.jdUtc) {
      dayLengthSeconds = (sunset.jdUtc - sunrise.jdUtc) * 86400;
    } else {
      dayLengthSeconds = (sunset.jdUtc + 1 - sunrise.jdUtc) * 86400;
    }
    const nextSunrise = findHorizonCrossingInWindow(
      sunFn,
      -0.833333,
      "rise",
      endJd,
      endJd + 1,
      timeZone
    );
    if (nextSunrise.jdUtc !== null && sunset.jdUtc !== null) {
      nightLengthSeconds = (nextSunrise.jdUtc - sunset.jdUtc) * 86400;
    } else {
      nightLengthSeconds = 86400 - dayLengthSeconds;
    }
  } else if (sunrise.status === "always_above") {
    dayLengthSeconds = 86400;
    nightLengthSeconds = 0;
  } else if (sunrise.status === "always_below") {
    dayLengthSeconds = 0;
    nightLengthSeconds = 86400;
  }
  return {
    date: dateStr,
    timeZone,
    latitudeDeg,
    longitudeDeg,
    sunrise,
    sunset,
    solarNoon: { ...noon, maxAltitudeDeg: noon.altitudeDeg },
    solarMidnight: { ...midnight, minAltitudeDeg: midnight.altitudeDeg },
    civilDawn,
    civilDusk,
    nauticalDawn,
    nauticalDusk,
    astronomicalDawn,
    astronomicalDusk,
    dayLengthSeconds,
    nightLengthSeconds,
    dayLengthFormatted: formatDurationHMS(dayLengthSeconds),
    nightLengthFormatted: formatDurationHMS(nightLengthSeconds)
  };
}
function computeMoonDayEvents(dateStr, latitudeDeg, longitudeDeg, timeZone) {
  const midnightUtc = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnightUtc);
  const endJd = startJd + 1;
  const moonFn = (jd) => {
    const m = moonHorizontalAt(jd, latitudeDeg, longitudeDeg);
    return {
      altitudeDeg: m.altitudeDeg,
      azimuthDeg: m.azimuthDeg,
      hourAngleDeg: m.hourAngleDeg,
      targetAlt: m.targetAltDeg
    };
  };
  const moonrise = findHorizonCrossingInWindow(moonFn, null, "rise", startJd, endJd, timeZone);
  const moonset = findHorizonCrossingInWindow(moonFn, null, "set", startJd, endJd, timeZone);
  const transit = findMeridianExtremum(moonFn, "max", startJd, endJd, timeZone);
  return {
    date: dateStr,
    timeZone,
    moonrise,
    moonset,
    lunarTransit: { ...transit, maxAltitudeDeg: transit.altitudeDeg }
  };
}
function computePlanetDayRiseSet(key, dateStr, latitudeDeg, longitudeDeg, timeZone) {
  const midnightUtc = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnightUtc);
  const endJd = startJd + 1;
  const plFn = (jd) => planetHorizontalAt(key, jd, latitudeDeg, longitudeDeg);
  return {
    rise: findHorizonCrossingInWindow(plFn, -0.566667, "rise", startJd, endJd, timeZone),
    set: findHorizonCrossingInWindow(plFn, -0.566667, "set", startJd, endJd, timeZone)
  };
}
function findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone) {
  const sunFn = (jd) => sunHorizontalAt(jd, latitudeDeg, longitudeDeg);
  const prevSunrise = findHorizonCrossingInWindow(
    sunFn,
    -0.833333,
    "rise",
    jdUtc - 1.2,
    jdUtc,
    timeZone,
    60,
    "last"
  );
  const nextSunrise = findHorizonCrossingInWindow(
    sunFn,
    -0.833333,
    "rise",
    jdUtc,
    jdUtc + 1.2,
    timeZone,
    60
  );
  if (prevSunrise.jdUtc !== null && nextSunrise.jdUtc !== null) {
    const sunset = findHorizonCrossingInWindow(
      sunFn,
      -0.833333,
      "set",
      prevSunrise.jdUtc,
      nextSunrise.jdUtc,
      timeZone,
      60
    );
    if (sunset.jdUtc !== null) {
      return {
        prevSunriseJd: prevSunrise.jdUtc,
        sunsetJd: sunset.jdUtc,
        nextSunriseJd: nextSunrise.jdUtc,
        isDaytime: jdUtc >= prevSunrise.jdUtc && jdUtc < sunset.jdUtc,
        isPolarFallback: false
      };
    }
  }
  const baseMid = Math.floor(jdUtc - 0.5) + 0.5 - longitudeDeg / 360;
  const fallbackRise = baseMid - 0.25;
  const fallbackSet = baseMid + 0.25;
  const prevRise = jdUtc >= fallbackRise ? fallbackRise : fallbackRise - 1;
  const nextRise = prevRise + 1;
  const set = prevRise + 0.5;
  return {
    prevSunriseJd: prevRise,
    sunsetJd: set,
    nextSunriseJd: nextRise,
    isDaytime: jdUtc >= prevRise && jdUtc < set,
    isPolarFallback: true
  };
}

// src/engine/vedic/ayanamsha.ts
var AYANAMSHA_PROFILES = {
  LAHIRI: {
    id: "LAHIRI",
    name: "Lahiri (Chitrapaksha)",
    sanskritName: "\u091A\u093F\u0924\u094D\u0930\u093E\u092A\u0915\u094D\u0937\u0940\u092F \u0932\u093E\u0939\u093F\u0930\u0940 \u0905\u092F\u0928\u093E\u0902\u0936",
    hindiName: "\u0932\u093E\u0939\u093F\u0930\u0940 (\u091A\u093F\u0924\u094D\u0930\u093E\u092A\u0915\u094D\u0937) \u0905\u092F\u0928\u093E\u0902\u0936",
    reference: "Indian Astronomical Ephemeris / Calendar Reform Committee (1955), IAU-aligned",
    formulaDescription: `23\xB015'00.658" at J1956.0 (JD 2435553.5) + IAU Lieske precession polynomial (50.28796"/yr at J2000)`,
    epochJd: 24355535e-1,
    // 1956-03-21 (Mean Vernal Equinox 1956) -> 23°15'00.658"
    epochValueDeg: 23 + 15 / 60 + 0.658 / 3600
  },
  TRUE_CHITRA: {
    id: "TRUE_CHITRA",
    name: "True Chitra (Spica 180\xB000')",
    sanskritName: "\u0936\u0941\u0926\u094D\u0927 \u091A\u093F\u0924\u094D\u0930\u093E \u0905\u092F\u0928\u093E\u0902\u0936",
    hindiName: "\u0936\u0941\u0926\u094D\u0927 \u091A\u093F\u0924\u094D\u0930\u093E \u0905\u092F\u0928\u093E\u0902\u0936",
    reference: `Hipparcos/Gaia Spica (\u03B1 Virginis) J2000 tropical longitude 203\xB050'28.65" - 180\xB0`,
    formulaDescription: `23\xB050'28.65" at J2000.0 (fixing Spica at exactly 180\xB000'00" Nirayana) + IAU precession`,
    epochJd: 2451545,
    epochValueDeg: 23 + 50 / 60 + 28.65 / 3600
  },
  KRISHNAMURTI: {
    id: "KRISHNAMURTI",
    name: "Krishnamurti (KP)",
    sanskritName: "\u0915\u0943\u0937\u094D\u0923\u092E\u0942\u0930\u094D\u0924\u093F \u0905\u092F\u0928\u093E\u0902\u0936",
    hindiName: "\u0915\u0943\u0937\u094D\u0923\u092E\u0942\u0930\u094D\u0924\u093F (\u0915\u0947.\u092A\u0940.) \u0905\u092F\u0928\u093E\u0902\u0936",
    reference: 'K.S. Krishnamurti (1962), KP Reader Tradition (291 CE zero-epoch ~ 50.2388"/yr)',
    formulaDescription: `23\xB046'54.0" at J2000.0 + 50.2388475"/yr secular precession`,
    epochJd: 2451545,
    epochValueDeg: 23 + 46 / 60 + 54 / 3600
  },
  RAMAN: {
    id: "RAMAN",
    name: "B.V. Raman",
    sanskritName: "\u0930\u092E\u0928 \u0905\u092F\u0928\u093E\u0902\u0936",
    hindiName: "\u092C\u0940.\u0935\u0940. \u0930\u092E\u0928 \u0905\u092F\u0928\u093E\u0902\u0936",
    reference: 'Dr. B.V. Raman (397 CE zero-epoch, 50.27"/yr precession)',
    formulaDescription: `22\xB024'44.0" at J2000.0 + IAU precession rate`,
    epochJd: 2451545,
    epochValueDeg: 22 + 24 / 60 + 44 / 3600
  },
  FAGAN_BRADLEY: {
    id: "FAGAN_BRADLEY",
    name: "Fagan-Bradley",
    sanskritName: "\u092B\u0948\u0917\u0928-\u092C\u094D\u0930\u0948\u0921\u0932\u0940 \u0905\u092F\u0928\u093E\u0902\u0936",
    hindiName: "\u092B\u0948\u0917\u0928-\u092C\u094D\u0930\u0948\u0921\u0932\u0940 \u0905\u092F\u0928\u093E\u0902\u0936",
    reference: "Cyril Fagan & Donald Bradley (1950), Spica 29\xB0 Libra / Aldebaran 15\xB0 Taurus",
    formulaDescription: `24\xB044'11.58" at J2000.0 + IAU precession rate`,
    epochJd: 2451545,
    epochValueDeg: 24 + 44 / 60 + 11.58 / 3600
  },
  SURYA_SIDDHANTA: {
    id: "SURYA_SIDDHANTA",
    name: 'Surya Siddhanta (Traditional 54"/yr)',
    sanskritName: "\u0938\u0942\u0930\u094D\u092F\u0938\u093F\u0926\u094D\u0927\u093E\u0928\u094D\u0924\u0940\u092F \u0905\u092F\u0928\u093E\u0902\u0936",
    hindiName: '\u0938\u0942\u0930\u094D\u092F \u0938\u093F\u0926\u094D\u0927\u093E\u0928\u094D\u0924 \u0905\u092F\u0928\u093E\u0902\u0936 (54"/\u0935\u0930\u094D\u0937)',
    reference: 'Surya Siddhanta / Saka 421 (499 CE) fixed linear annual precession 54"/yr',
    formulaDescription: '54.0" \xD7 (Year - 499.216) linear sidereal precession (distinct from modern IAU 50.29"/yr)',
    epochJd: 1903399,
    // ~499-03-21
    epochValueDeg: 0
  }
};
function accumulatedPrecessionArcsec(jdTt) {
  const T = julianCenturies(jdTt);
  return 5028.796195 * T + 1.1054348 * T * T + 7964e-8 * T ** 3;
}
function computeAyanamsha(jdTt, ayanamshaId = "LAHIRI") {
  const def = AYANAMSHA_PROFILES[ayanamshaId] ?? AYANAMSHA_PROFILES.LAHIRI;
  const T = julianCenturies(jdTt);
  let valueDeg;
  let rateArcsecPerYear;
  if (ayanamshaId === "SURYA_SIDDHANTA") {
    const yearsSince499 = (jdTt - def.epochJd) / 365.25636;
    valueDeg = yearsSince499 * 54 / 3600;
    rateArcsecPerYear = 54;
  } else if (ayanamshaId === "KRISHNAMURTI") {
    const yearsSinceJ2000 = (jdTt - 2451545) / 365.25;
    rateArcsecPerYear = 50.2388475;
    valueDeg = def.epochValueDeg + yearsSinceJ2000 * rateArcsecPerYear / 3600;
  } else {
    const pAtEpoch = accumulatedPrecessionArcsec(def.epochJd);
    const pAtTarget = accumulatedPrecessionArcsec(jdTt);
    valueDeg = def.epochValueDeg + (pAtTarget - pAtEpoch) / 3600;
    rateArcsecPerYear = 50.28796195 + 2.2108696 * T * 0.01;
  }
  return {
    id: def.id,
    name: def.name,
    valueDeg,
    valueDms: degToDMS(valueDeg, true).formatted,
    precessionRateArcsecPerYear: rateArcsecPerYear,
    formulaDescription: def.formulaDescription,
    reference: def.reference
  };
}
function tropicalToSidereal(tropicalLonDeg, jdTt, ayanamshaId = "LAHIRI") {
  const ay = computeAyanamsha(jdTt, ayanamshaId);
  return normalizeDeg(tropicalLonDeg - ay.valueDeg);
}

// src/engine/panchang/constants.ts
var RASHIS = [
  { number: 1, english: "Aries", sanskrit: "Mesha", sanskritDevanagari: "\u092E\u0947\u0937", hindi: "\u092E\u0947\u0937", lord: "Mangal", element: "Agni", modality: "Chara" },
  { number: 2, english: "Taurus", sanskrit: "Vrishabha", sanskritDevanagari: "\u0935\u0943\u0937\u092D", hindi: "\u0935\u0943\u0937\u092D", lord: "Shukra", element: "Prithvi", modality: "Sthira" },
  { number: 3, english: "Gemini", sanskrit: "Mithuna", sanskritDevanagari: "\u092E\u093F\u0925\u0941\u0928", hindi: "\u092E\u093F\u0925\u0941\u0928", lord: "Budha", element: "Vayu", modality: "Dwiswabhava" },
  { number: 4, english: "Cancer", sanskrit: "Karka", sanskritDevanagari: "\u0915\u0930\u094D\u0915", hindi: "\u0915\u0930\u094D\u0915", lord: "Chandra", element: "Jala", modality: "Chara" },
  { number: 5, english: "Leo", sanskrit: "Simha", sanskritDevanagari: "\u0938\u093F\u0902\u0939", hindi: "\u0938\u093F\u0902\u0939", lord: "Surya", element: "Agni", modality: "Sthira" },
  { number: 6, english: "Virgo", sanskrit: "Kanya", sanskritDevanagari: "\u0915\u0928\u094D\u092F\u093E", hindi: "\u0915\u0928\u094D\u092F\u093E", lord: "Budha", element: "Prithvi", modality: "Dwiswabhava" },
  { number: 7, english: "Libra", sanskrit: "Tula", sanskritDevanagari: "\u0924\u0941\u0932\u093E", hindi: "\u0924\u0941\u0932\u093E", lord: "Shukra", element: "Vayu", modality: "Chara" },
  { number: 8, english: "Scorpio", sanskrit: "Vrishchika", sanskritDevanagari: "\u0935\u0943\u0936\u094D\u091A\u093F\u0915", hindi: "\u0935\u0943\u0936\u094D\u091A\u093F\u0915", lord: "Mangal", element: "Jala", modality: "Sthira" },
  { number: 9, english: "Sagittarius", sanskrit: "Dhanu", sanskritDevanagari: "\u0927\u0928\u0941", hindi: "\u0927\u0928\u0941", lord: "Guru", element: "Agni", modality: "Dwiswabhava" },
  { number: 10, english: "Capricorn", sanskrit: "Makara", sanskritDevanagari: "\u092E\u0915\u0930", hindi: "\u092E\u0915\u0930", lord: "Shani", element: "Prithvi", modality: "Chara" },
  { number: 11, english: "Aquarius", sanskrit: "Kumbha", sanskritDevanagari: "\u0915\u0941\u092E\u094D\u092D", hindi: "\u0915\u0941\u0902\u092D", lord: "Shani", element: "Vayu", modality: "Sthira" },
  { number: 12, english: "Pisces", sanskrit: "Meena", sanskritDevanagari: "\u092E\u0940\u0928", hindi: "\u092E\u0940\u0928", lord: "Guru", element: "Jala", modality: "Dwiswabhava" }
];
var NAKSHATRAS = [
  { number: 1, english: "Ashwini", sanskrit: "A\u015Bvin\u012B", sanskritDevanagari: "\u0905\u0936\u094D\u0935\u093F\u0928\u0940", hindi: "\u0905\u0936\u094D\u0935\u093F\u0928\u0940", lord: "Ketu", deity: "Ashwini Kumaras", gana: "Deva", padas: ["Chu", "Che", "Cho", "La"] },
  { number: 2, english: "Bharani", sanskrit: "Bhara\u1E47\u012B", sanskritDevanagari: "\u092D\u0930\u0923\u0940", hindi: "\u092D\u0930\u0923\u0940", lord: "Shukra", deity: "Yama", gana: "Manushya", padas: ["Li", "Lu", "Le", "Lo"] },
  { number: 3, english: "Krittika", sanskrit: "K\u1E5Bttik\u0101", sanskritDevanagari: "\u0915\u0943\u0924\u094D\u0924\u093F\u0915\u093E", hindi: "\u0915\u0943\u0924\u094D\u0924\u093F\u0915\u093E", lord: "Surya", deity: "Agni", gana: "Rakshasa", padas: ["A", "I", "U", "E"] },
  { number: 4, english: "Rohini", sanskrit: "Rohi\u1E47\u012B", sanskritDevanagari: "\u0930\u094B\u0939\u093F\u0923\u0940", hindi: "\u0930\u094B\u0939\u093F\u0923\u0940", lord: "Chandra", deity: "Brahma / Prajapati", gana: "Manushya", padas: ["O", "Va", "Vi", "Vu"] },
  { number: 5, english: "Mrigashira", sanskrit: "M\u1E5Bga\u015Bir\u0101", sanskritDevanagari: "\u092E\u0943\u0917\u0936\u093F\u0930\u093E", hindi: "\u092E\u0943\u0917\u0936\u093F\u0930\u093E", lord: "Mangal", deity: "Soma", gana: "Deva", padas: ["Ve", "Vo", "Ka", "Ki"] },
  { number: 6, english: "Ardra", sanskrit: "\u0100rdr\u0101", sanskritDevanagari: "\u0906\u0930\u094D\u0926\u094D\u0930\u093E", hindi: "\u0906\u0930\u094D\u0926\u094D\u0930\u093E", lord: "Rahu", deity: "Rudra", gana: "Manushya", padas: ["Ku", "Gha", "Nga", "Chha"] },
  { number: 7, english: "Punarvasu", sanskrit: "Punarvasu", sanskritDevanagari: "\u092A\u0941\u0928\u0930\u094D\u0935\u0938\u0941", hindi: "\u092A\u0941\u0928\u0930\u094D\u0935\u0938\u0941", lord: "Guru", deity: "Aditi", gana: "Deva", padas: ["Ke", "Ko", "Ha", "Hi"] },
  { number: 8, english: "Pushya", sanskrit: "Pu\u1E63ya", sanskritDevanagari: "\u092A\u0941\u0937\u094D\u092F", hindi: "\u092A\u0941\u0937\u094D\u092F", lord: "Shani", deity: "Brihaspati", gana: "Deva", padas: ["Hu", "He", "Ho", "Da"] },
  { number: 9, english: "Ashlesha", sanskrit: "\u0100\u015Ble\u1E63\u0101", sanskritDevanagari: "\u0906\u0936\u094D\u0932\u0947\u0937\u093E", hindi: "\u0905\u0936\u094D\u0932\u0947\u0937\u093E", lord: "Budha", deity: "Nagas / Sarpa", gana: "Rakshasa", padas: ["Di", "Du", "De", "Do"] },
  { number: 10, english: "Magha", sanskrit: "Magh\u0101", sanskritDevanagari: "\u092E\u0918\u093E", hindi: "\u092E\u0918\u093E", lord: "Ketu", deity: "Pitris", gana: "Rakshasa", padas: ["Ma", "Mi", "Mu", "Me"] },
  { number: 11, english: "Purva Phalguni", sanskrit: "P\u016Brva Phalgun\u012B", sanskritDevanagari: "\u092A\u0942\u0930\u094D\u0935\u092B\u093E\u0932\u094D\u0917\u0941\u0928\u0940", hindi: "\u092A\u0942\u0930\u094D\u0935\u093E\u092B\u093E\u0932\u094D\u0917\u0941\u0928\u0940", lord: "Shukra", deity: "Bhaga", gana: "Manushya", padas: ["Mo", "Ta", "Ti", "Tu"] },
  { number: 12, english: "Uttara Phalguni", sanskrit: "Uttara Phalgun\u012B", sanskritDevanagari: "\u0909\u0924\u094D\u0924\u0930\u092B\u093E\u0932\u094D\u0917\u0941\u0928\u0940", hindi: "\u0909\u0924\u094D\u0924\u0930\u093E\u092B\u093E\u0932\u094D\u0917\u0941\u0928\u0940", lord: "Surya", deity: "Aryaman", gana: "Manushya", padas: ["Te", "To", "Pa", "Pi"] },
  { number: 13, english: "Hasta", sanskrit: "Hasta", sanskritDevanagari: "\u0939\u0938\u094D\u0924", hindi: "\u0939\u0938\u094D\u0924", lord: "Chandra", deity: "Savitar", gana: "Deva", padas: ["Pu", "Sha", "Na", "Tha"] },
  { number: 14, english: "Chitra", sanskrit: "Citr\u0101", sanskritDevanagari: "\u091A\u093F\u0924\u094D\u0930\u093E", hindi: "\u091A\u093F\u0924\u094D\u0930\u093E", lord: "Mangal", deity: "Tvashtar / Vishwakarma", gana: "Rakshasa", padas: ["Pe", "Po", "Ra", "Ri"] },
  { number: 15, english: "Swati", sanskrit: "Sv\u0101t\u012B", sanskritDevanagari: "\u0938\u094D\u0935\u093E\u0924\u0940", hindi: "\u0938\u094D\u0935\u093E\u0924\u093F", lord: "Rahu", deity: "Vayu", gana: "Deva", padas: ["Ru", "Re", "Ro", "Ta"] },
  { number: 16, english: "Vishakha", sanskrit: "Vi\u015B\u0101kh\u0101", sanskritDevanagari: "\u0935\u093F\u0936\u093E\u0916\u093E", hindi: "\u0935\u093F\u0936\u093E\u0916\u093E", lord: "Guru", deity: "Indra-Agni", gana: "Rakshasa", padas: ["Ti", "Tu", "Te", "To"] },
  { number: 17, english: "Anuradha", sanskrit: "Anur\u0101dh\u0101", sanskritDevanagari: "\u0905\u0928\u0941\u0930\u093E\u0927\u093E", hindi: "\u0905\u0928\u0941\u0930\u093E\u0927\u093E", lord: "Shani", deity: "Mitra", gana: "Deva", padas: ["Na", "Ni", "Nu", "Ne"] },
  { number: 18, english: "Jyeshtha", sanskrit: "Jye\u1E63\u1E6Dh\u0101", sanskritDevanagari: "\u091C\u094D\u092F\u0947\u0937\u094D\u0920\u093E", hindi: "\u091C\u094D\u092F\u0947\u0937\u094D\u0920\u093E", lord: "Budha", deity: "Indra", gana: "Rakshasa", padas: ["No", "Ya", "Yi", "Yu"] },
  { number: 19, english: "Mula", sanskrit: "M\u016Bla", sanskritDevanagari: "\u092E\u0942\u0932", hindi: "\u092E\u0942\u0932", lord: "Ketu", deity: "Nirriti", gana: "Rakshasa", padas: ["Ye", "Yo", "Bha", "Bhi"] },
  { number: 20, english: "Purva Ashadha", sanskrit: "P\u016Brv\u0101\u1E63\u0101\u1E0Dh\u0101", sanskritDevanagari: "\u092A\u0942\u0930\u094D\u0935\u093E\u0937\u093E\u0922\u093C\u093E", hindi: "\u092A\u0942\u0930\u094D\u0935\u093E\u0937\u093E\u0922\u093C\u093E", lord: "Shukra", deity: "Apas", gana: "Manushya", padas: ["Bhu", "Dha", "Pha", "Dha"] },
  { number: 21, english: "Uttara Ashadha", sanskrit: "Uttar\u0101\u1E63\u0101\u1E0Dh\u0101", sanskritDevanagari: "\u0909\u0924\u094D\u0924\u0930\u093E\u0937\u093E\u0922\u093C\u093E", hindi: "\u0909\u0924\u094D\u0924\u0930\u093E\u0937\u093E\u0922\u093C\u093E", lord: "Surya", deity: "Vishwadevas", gana: "Manushya", padas: ["Bhe", "Bho", "Ja", "Ji"] },
  { number: 22, english: "Shravana", sanskrit: "\u015Arava\u1E47a", sanskritDevanagari: "\u0936\u094D\u0930\u0935\u0923", hindi: "\u0936\u094D\u0930\u0935\u0923", lord: "Chandra", deity: "Vishnu", gana: "Deva", padas: ["Ju", "Je", "Jo", "Gha"] },
  { number: 23, english: "Dhanishta", sanskrit: "Dhani\u1E63\u1E6Dh\u0101", sanskritDevanagari: "\u0927\u0928\u093F\u0937\u094D\u0920\u093E", hindi: "\u0927\u0928\u093F\u0937\u094D\u0920\u093E", lord: "Mangal", deity: "Ashta Vasus", gana: "Rakshasa", padas: ["Ga", "Gi", "Gu", "Ge"] },
  { number: 24, english: "Shatabhisha", sanskrit: "\u015Aatabhi\u1E63\u0101", sanskritDevanagari: "\u0936\u0924\u092D\u093F\u0937\u093E", hindi: "\u0936\u0924\u092D\u093F\u0937\u093E", lord: "Rahu", deity: "Varuna", gana: "Rakshasa", padas: ["Go", "Sa", "Si", "Su"] },
  { number: 25, english: "Purva Bhadrapada", sanskrit: "P\u016Brva Bh\u0101drapad\u0101", sanskritDevanagari: "\u092A\u0942\u0930\u094D\u0935\u092D\u093E\u0926\u094D\u0930\u092A\u0926\u093E", hindi: "\u092A\u0942\u0930\u094D\u0935\u093E\u092D\u093E\u0926\u094D\u0930\u092A\u0926", lord: "Guru", deity: "Aja Ekapada", gana: "Manushya", padas: ["Se", "So", "Da", "Di"] },
  { number: 26, english: "Uttara Bhadrapada", sanskrit: "Uttara Bh\u0101drapad\u0101", sanskritDevanagari: "\u0909\u0924\u094D\u0924\u0930\u092D\u093E\u0926\u094D\u0930\u092A\u0926\u093E", hindi: "\u0909\u0924\u094D\u0924\u0930\u093E\u092D\u093E\u0926\u094D\u0930\u092A\u0926", lord: "Shani", deity: "Ahir Budhnya", gana: "Manushya", padas: ["Du", "Tha", "Jha", "Nya"] },
  { number: 27, english: "Revati", sanskrit: "Revat\u012B", sanskritDevanagari: "\u0930\u0947\u0935\u0924\u0940", hindi: "\u0930\u0947\u0935\u0924\u0940", lord: "Budha", deity: "Pushan", gana: "Deva", padas: ["De", "Do", "Cha", "Chi"] }
];
var TITHI_NAMES_15 = [
  { english: "Pratipada", sanskrit: "Pratipat", sanskritDev: "\u092A\u094D\u0930\u0924\u093F\u092A\u0926\u093E", hindi: "\u092A\u094D\u0930\u0924\u093F\u092A\u0926\u093E", deity: "Agni", cat: "Nanda" },
  { english: "Dwitiya", sanskrit: "Dvit\u012By\u0101", sanskritDev: "\u0926\u094D\u0935\u093F\u0924\u0940\u092F\u093E", hindi: "\u0926\u094D\u0935\u093F\u0924\u0940\u092F\u093E", deity: "Brahma", cat: "Bhadra" },
  { english: "Tritiya", sanskrit: "T\u1E5Bt\u012By\u0101", sanskritDev: "\u0924\u0943\u0924\u0940\u092F\u093E", hindi: "\u0924\u0943\u0924\u0940\u092F\u093E", deity: "Gauri", cat: "Jaya" },
  { english: "Chaturthi", sanskrit: "Caturth\u012B", sanskritDev: "\u091A\u0924\u0941\u0930\u094D\u0925\u0940", hindi: "\u091A\u0924\u0941\u0930\u094D\u0925\u0940", deity: "Ganesha", cat: "Rikta" },
  { english: "Panchami", sanskrit: "Pa\xF1cam\u012B", sanskritDev: "\u092A\u091E\u094D\u091A\u092E\u0940", hindi: "\u092A\u0902\u091A\u092E\u0940", deity: "Nagas", cat: "Purna" },
  { english: "Shashthi", sanskrit: "\u1E62a\u1E63\u1E6Dh\u012B", sanskritDev: "\u0937\u0937\u094D\u0920\u0940", hindi: "\u0937\u0937\u094D\u0920\u0940", deity: "Kartikeya", cat: "Nanda" },
  { english: "Saptami", sanskrit: "Saptam\u012B", sanskritDev: "\u0938\u092A\u094D\u0924\u092E\u0940", hindi: "\u0938\u092A\u094D\u0924\u092E\u0940", deity: "Surya", cat: "Bhadra" },
  { english: "Ashtami", sanskrit: "A\u1E63\u1E6Dam\u012B", sanskritDev: "\u0905\u0937\u094D\u091F\u092E\u0940", hindi: "\u0905\u0937\u094D\u091F\u092E\u0940", deity: "Shiva", cat: "Jaya" },
  { english: "Navami", sanskrit: "Navam\u012B", sanskritDev: "\u0928\u0935\u092E\u0940", hindi: "\u0928\u0935\u092E\u0940", deity: "Durga", cat: "Rikta" },
  { english: "Dashami", sanskrit: "Da\u015Bam\u012B", sanskritDev: "\u0926\u0936\u092E\u0940", hindi: "\u0926\u0936\u092E\u0940", deity: "Yama", cat: "Purna" },
  { english: "Ekadashi", sanskrit: "Ek\u0101da\u015B\u012B", sanskritDev: "\u090F\u0915\u093E\u0926\u0936\u0940", hindi: "\u090F\u0915\u093E\u0926\u0936\u0940", deity: "Vishwadevas", cat: "Nanda" },
  { english: "Dwadashi", sanskrit: "Dv\u0101da\u015B\u012B", sanskritDev: "\u0926\u094D\u0935\u093E\u0926\u0936\u0940", hindi: "\u0926\u094D\u0935\u093E\u0926\u0936\u0940", deity: "Vishnu", cat: "Bhadra" },
  { english: "Trayodashi", sanskrit: "Trayoda\u015B\u012B", sanskritDev: "\u0924\u094D\u0930\u092F\u094B\u0926\u0936\u0940", hindi: "\u0924\u094D\u0930\u092F\u094B\u0926\u0936\u0940", deity: "Kamadeva", cat: "Jaya" },
  { english: "Chaturdashi", sanskrit: "Caturda\u015B\u012B", sanskritDev: "\u091A\u0924\u0941\u0930\u094D\u0926\u0936\u0940", hindi: "\u091A\u0924\u0941\u0930\u094D\u0926\u0936\u0940", deity: "Shiva", cat: "Rikta" },
  { english: "Purnima", sanskrit: "P\u016Br\u1E47im\u0101", sanskritDev: "\u092A\u0942\u0930\u094D\u0923\u093F\u092E\u093E", hindi: "\u092A\u0942\u0930\u094D\u0923\u093F\u092E\u093E", deity: "Chandra", cat: "Purna" }
];
var TITHIS = Array.from({ length: 30 }, (_, idx) => {
  const num = idx + 1;
  const isShukla = num <= 15;
  const pakshaNumber = isShukla ? num : num - 15;
  const base = TITHI_NAMES_15[pakshaNumber - 1];
  const isAmavasya = num === 30;
  return {
    number: num,
    pakshaNumber,
    paksha: isShukla ? "Shukla" : "Krishna",
    english: isAmavasya ? "Amavasya" : `${isShukla ? "Shukla" : "Krishna"} ${base.english}`,
    sanskrit: isAmavasya ? "Am\u0101v\u0101sy\u0101" : `${isShukla ? "\u015Aukla" : "K\u1E5B\u1E63\u1E47a"} ${base.sanskrit}`,
    sanskritDevanagari: isAmavasya ? "\u0905\u092E\u093E\u0935\u0938\u094D\u092F\u093E" : `${isShukla ? "\u0936\u0941\u0915\u094D\u0932" : "\u0915\u0943\u0937\u094D\u0923"} ${base.sanskritDev}`,
    hindi: isAmavasya ? "\u0905\u092E\u093E\u0935\u0938\u094D\u092F\u093E" : `${isShukla ? "\u0936\u0941\u0915\u094D\u0932" : "\u0915\u0943\u0937\u094D\u0923"} ${base.hindi}`,
    deity: isAmavasya ? "Pitris" : base.deity,
    category: base.cat
  };
});
var VAARS = [
  { index: 0, english: "Sunday", sanskrit: "Raviv\u0101sara", sanskritDevanagari: "\u0930\u0935\u093F\u0935\u093E\u0938\u0930\u0903", hindi: "\u0930\u0935\u093F\u0935\u093E\u0930", lord: "Surya" },
  { index: 1, english: "Monday", sanskrit: "Somav\u0101sara", sanskritDevanagari: "\u0938\u094B\u092E\u0935\u093E\u0938\u0930\u0903", hindi: "\u0938\u094B\u092E\u0935\u093E\u0930", lord: "Chandra" },
  { index: 2, english: "Tuesday", sanskrit: "Ma\u1E45galav\u0101sara", sanskritDevanagari: "\u092E\u0919\u094D\u0917\u0932\u0935\u093E\u0938\u0930\u0903", hindi: "\u092E\u0902\u0917\u0932\u0935\u093E\u0930", lord: "Mangal" },
  { index: 3, english: "Wednesday", sanskrit: "Budhav\u0101sara", sanskritDevanagari: "\u092C\u0941\u0927\u0935\u093E\u0938\u0930\u0903", hindi: "\u092C\u0941\u0927\u0935\u093E\u0930", lord: "Budha" },
  { index: 4, english: "Thursday", sanskrit: "Guruv\u0101sara", sanskritDevanagari: "\u0917\u0941\u0930\u0941\u0935\u093E\u0938\u0930\u0903", hindi: "\u0917\u0941\u0930\u0941\u0935\u093E\u0930", lord: "Guru" },
  { index: 5, english: "Friday", sanskrit: "\u015Aukrav\u0101sara", sanskritDevanagari: "\u0936\u0941\u0915\u094D\u0930\u0935\u093E\u0938\u0930\u0903", hindi: "\u0936\u0941\u0915\u094D\u0930\u0935\u093E\u0930", lord: "Shukra" },
  { index: 6, english: "Saturday", sanskrit: "\u015Aaniv\u0101sara", sanskritDevanagari: "\u0936\u0928\u093F\u0935\u093E\u0938\u0930\u0903", hindi: "\u0936\u0928\u093F\u0935\u093E\u0930", lord: "Shani" }
];
var NITYA_YOGAS = [
  { number: 1, english: "Vishkumbha", sanskrit: "Vi\u1E63kumbha", sanskritDevanagari: "\u0935\u093F\u0937\u094D\u0915\u092E\u094D\u092D", hindi: "\u0935\u093F\u0937\u094D\u0915\u0902\u092D", quality: "Mixed" },
  { number: 2, english: "Priti", sanskrit: "Pr\u012Bti", sanskritDevanagari: "\u092A\u094D\u0930\u0940\u0924\u093F", hindi: "\u092A\u094D\u0930\u0940\u0924\u093F", quality: "Auspicious" },
  { number: 3, english: "Ayushman", sanskrit: "\u0100yu\u1E63m\u0101n", sanskritDevanagari: "\u0906\u092F\u0941\u0937\u094D\u092E\u093E\u0928\u094D", hindi: "\u0906\u092F\u0941\u0937\u094D\u092E\u093E\u0928", quality: "Auspicious" },
  { number: 4, english: "Saubhagya", sanskrit: "Saubh\u0101gya", sanskritDevanagari: "\u0938\u094C\u092D\u093E\u0917\u094D\u092F", hindi: "\u0938\u094C\u092D\u093E\u0917\u094D\u092F", quality: "Auspicious" },
  { number: 5, english: "Shobhana", sanskrit: "\u015Aobhana", sanskritDevanagari: "\u0936\u094B\u092D\u0928", hindi: "\u0936\u094B\u092D\u0928", quality: "Auspicious" },
  { number: 6, english: "Atiganda", sanskrit: "Atiga\u1E47\u1E0Da", sanskritDevanagari: "\u0905\u0924\u093F\u0917\u0923\u094D\u0921", hindi: "\u0905\u0924\u093F\u0917\u0902\u0921", quality: "Inauspicious" },
  { number: 7, english: "Sukarma", sanskrit: "Sukarm\u0101", sanskritDevanagari: "\u0938\u0941\u0915\u0930\u094D\u092E\u093E", hindi: "\u0938\u0941\u0915\u0930\u094D\u092E\u093E", quality: "Auspicious" },
  { number: 8, english: "Dhriti", sanskrit: "Dh\u1E5Bti", sanskritDevanagari: "\u0927\u0943\u0924\u093F", hindi: "\u0927\u0943\u0924\u093F", quality: "Auspicious" },
  { number: 9, english: "Shula", sanskrit: "\u015A\u016Bla", sanskritDevanagari: "\u0936\u0942\u0932", hindi: "\u0936\u0942\u0932", quality: "Inauspicious" },
  { number: 10, english: "Ganda", sanskrit: "Ga\u1E47\u1E0Da", sanskritDevanagari: "\u0917\u0923\u094D\u0921", hindi: "\u0917\u0902\u0921", quality: "Inauspicious" },
  { number: 11, english: "Vriddhi", sanskrit: "V\u1E5Bddhi", sanskritDevanagari: "\u0935\u0943\u0926\u094D\u0927\u093F", hindi: "\u0935\u0943\u0926\u094D\u0927\u093F", quality: "Auspicious" },
  { number: 12, english: "Dhruva", sanskrit: "Dhruva", sanskritDevanagari: "\u0927\u094D\u0930\u0941\u0935", hindi: "\u0927\u094D\u0930\u0941\u0935", quality: "Auspicious" },
  { number: 13, english: "Vyaghata", sanskrit: "Vy\u0101gh\u0101ta", sanskritDevanagari: "\u0935\u094D\u092F\u093E\u0918\u093E\u0924", hindi: "\u0935\u094D\u092F\u093E\u0918\u093E\u0924", quality: "Inauspicious" },
  { number: 14, english: "Harshana", sanskrit: "Har\u1E63a\u1E47a", sanskritDevanagari: "\u0939\u0930\u094D\u0937\u0923", hindi: "\u0939\u0930\u094D\u0937\u0923", quality: "Auspicious" },
  { number: 15, english: "Vajra", sanskrit: "Vajra", sanskritDevanagari: "\u0935\u091C\u094D\u0930", hindi: "\u0935\u091C\u094D\u0930", quality: "Mixed" },
  { number: 16, english: "Siddhi", sanskrit: "Siddhi", sanskritDevanagari: "\u0938\u093F\u0926\u094D\u0927\u093F", hindi: "\u0938\u093F\u0926\u094D\u0927\u093F", quality: "Auspicious" },
  { number: 17, english: "Vyatipata", sanskrit: "Vyat\u012Bp\u0101ta", sanskritDevanagari: "\u0935\u094D\u092F\u0924\u0940\u092A\u093E\u0924", hindi: "\u0935\u094D\u092F\u0924\u0940\u092A\u093E\u0924", quality: "Inauspicious" },
  { number: 18, english: "Variyan", sanskrit: "Var\u012By\u0101n", sanskritDevanagari: "\u0935\u0930\u0940\u092F\u093E\u0928\u094D", hindi: "\u0935\u0930\u0940\u092F\u093E\u0928", quality: "Auspicious" },
  { number: 19, english: "Parigha", sanskrit: "Parigha", sanskritDevanagari: "\u092A\u0930\u093F\u0918", hindi: "\u092A\u0930\u093F\u0918", quality: "Inauspicious" },
  { number: 20, english: "Shiva", sanskrit: "\u015Aiva", sanskritDevanagari: "\u0936\u093F\u0935", hindi: "\u0936\u093F\u0935", quality: "Auspicious" },
  { number: 21, english: "Siddha", sanskrit: "Siddha", sanskritDevanagari: "\u0938\u093F\u0926\u094D\u0927", hindi: "\u0938\u093F\u0926\u094D\u0927", quality: "Auspicious" },
  { number: 22, english: "Sadhya", sanskrit: "S\u0101dhya", sanskritDevanagari: "\u0938\u093E\u0927\u094D\u092F", hindi: "\u0938\u093E\u0927\u094D\u092F", quality: "Auspicious" },
  { number: 23, english: "Shubha", sanskrit: "\u015Aubha", sanskritDevanagari: "\u0936\u0941\u092D", hindi: "\u0936\u0941\u092D", quality: "Auspicious" },
  { number: 24, english: "Shukla", sanskrit: "\u015Aukla", sanskritDevanagari: "\u0936\u0941\u0915\u094D\u0932", hindi: "\u0936\u0941\u0915\u094D\u0932", quality: "Auspicious" },
  { number: 25, english: "Brahma", sanskrit: "Brahma", sanskritDevanagari: "\u092C\u094D\u0930\u0939\u094D\u092E", hindi: "\u092C\u094D\u0930\u0939\u094D\u092E", quality: "Auspicious" },
  { number: 26, english: "Indra", sanskrit: "Indra", sanskritDevanagari: "\u0907\u0928\u094D\u0926\u094D\u0930", hindi: "\u0907\u0902\u0926\u094D\u0930", quality: "Auspicious" },
  { number: 27, english: "Vaidhriti", sanskrit: "Vaidh\u1E5Bti", sanskritDevanagari: "\u0935\u0948\u0927\u0943\u0924\u093F", hindi: "\u0935\u0948\u0927\u0943\u0924\u093F", quality: "Inauspicious" }
];
var KARANA_TYPES = {
  Bava: { id: "Bava", english: "Bava", sanskrit: "Bava", sanskritDevanagari: "\u092C\u0935", hindi: "\u092C\u0935", nature: "Chara", isBhadra: false },
  Balava: { id: "Balava", english: "Balava", sanskrit: "B\u0101lava", sanskritDevanagari: "\u092C\u093E\u0932\u0935", hindi: "\u092C\u093E\u0932\u0935", nature: "Chara", isBhadra: false },
  Kaulava: { id: "Kaulava", english: "Kaulava", sanskrit: "Kaulava", sanskritDevanagari: "\u0915\u094C\u0932\u0935", hindi: "\u0915\u094C\u0932\u0935", nature: "Chara", isBhadra: false },
  Taitila: { id: "Taitila", english: "Taitila", sanskrit: "Taitila", sanskritDevanagari: "\u0924\u0948\u0924\u093F\u0932", hindi: "\u0924\u0948\u0924\u093F\u0932", nature: "Chara", isBhadra: false },
  Garaja: { id: "Garaja", english: "Garaja", sanskrit: "Garaja", sanskritDevanagari: "\u0917\u0930\u091C", hindi: "\u0917\u0930\u091C", nature: "Chara", isBhadra: false },
  Vanija: { id: "Vanija", english: "Vanija", sanskrit: "Va\u1E47ija", sanskritDevanagari: "\u0935\u0923\u093F\u091C", hindi: "\u0935\u0923\u093F\u091C", nature: "Chara", isBhadra: false },
  Vishti: { id: "Vishti", english: "Vishti (Bhadra)", sanskrit: "Vi\u1E63\u1E6Di (Bhadr\u0101)", sanskritDevanagari: "\u0935\u093F\u0937\u094D\u091F\u093F (\u092D\u0926\u094D\u0930\u093E)", hindi: "\u0935\u093F\u0937\u094D\u091F\u093F (\u092D\u0926\u094D\u0930\u093E)", nature: "Chara", isBhadra: true },
  Shakuni: { id: "Shakuni", english: "Shakuni", sanskrit: "\u015Aakuni", sanskritDevanagari: "\u0936\u0915\u0941\u0928\u093F", hindi: "\u0936\u0915\u0941\u0928\u093F", nature: "Sthira", isBhadra: false },
  Chatushpada: { id: "Chatushpada", english: "Chatushpada", sanskrit: "Catu\u1E63pada", sanskritDevanagari: "\u091A\u0924\u0941\u0937\u094D\u092A\u0926", hindi: "\u091A\u0924\u0941\u0937\u094D\u092A\u0926", nature: "Sthira", isBhadra: false },
  Naga: { id: "Naga", english: "Naga", sanskrit: "N\u0101ga", sanskritDevanagari: "\u0928\u093E\u0917", hindi: "\u0928\u093E\u0917", nature: "Sthira", isBhadra: false },
  Kimstughna: { id: "Kimstughna", english: "Kimstughna", sanskrit: "Ki\u1E43stughna", sanskritDevanagari: "\u0915\u093F\u0902\u0938\u094D\u0924\u0941\u0918\u094D\u0928", hindi: "\u0915\u093F\u0902\u0938\u094D\u0924\u0941\u0918\u094D\u0928", nature: "Sthira", isBhadra: false }
};
var CHARA_CYCLE = ["Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"];
function getKaranaMetaForHalfTithi(halfTithiIndex0) {
  const idx = (halfTithiIndex0 % 60 + 60) % 60;
  if (idx === 0) return KARANA_TYPES.Kimstughna;
  if (idx === 57) return KARANA_TYPES.Shakuni;
  if (idx === 58) return KARANA_TYPES.Chatushpada;
  if (idx === 59) return KARANA_TYPES.Naga;
  const charaKey = CHARA_CYCLE[(idx - 1) % 7];
  return KARANA_TYPES[charaKey];
}
var LUNAR_MONTHS = [
  { english: "Chaitra", sanskrit: "Caitra", sanskritDevanagari: "\u091A\u0948\u0924\u094D\u0930", hindi: "\u091A\u0948\u0924\u094D\u0930" },
  { english: "Vaishakha", sanskrit: "Vai\u015B\u0101kha", sanskritDevanagari: "\u0935\u0948\u0936\u093E\u0916", hindi: "\u0935\u0948\u0936\u093E\u0916" },
  { english: "Jyeshtha", sanskrit: "Jye\u1E63\u1E6Dha", sanskritDevanagari: "\u091C\u094D\u092F\u0947\u0937\u094D\u0920", hindi: "\u091C\u094D\u092F\u0947\u0937\u094D\u0920" },
  { english: "Ashadha", sanskrit: "\u0100\u1E63\u0101\u1E0Dha", sanskritDevanagari: "\u0906\u0937\u093E\u0922\u093C", hindi: "\u0906\u0937\u093E\u0922\u093C" },
  { english: "Shravana", sanskrit: "\u015Ar\u0101va\u1E47a", sanskritDevanagari: "\u0936\u094D\u0930\u093E\u0935\u0923", hindi: "\u0938\u093E\u0935\u0928" },
  { english: "Bhadrapada", sanskrit: "Bh\u0101drapada", sanskritDevanagari: "\u092D\u093E\u0926\u094D\u0930\u092A\u0926", hindi: "\u092D\u093E\u0926\u094D\u0930\u092A\u0926" },
  { english: "Ashwin", sanskrit: "\u0100\u015Bvina", sanskritDevanagari: "\u0906\u0936\u094D\u0935\u093F\u0928", hindi: "\u0906\u0936\u094D\u0935\u093F\u0928" },
  { english: "Kartika", sanskrit: "K\u0101rttika", sanskritDevanagari: "\u0915\u093E\u0930\u094D\u0924\u093F\u0915", hindi: "\u0915\u093E\u0930\u094D\u0924\u093F\u0915" },
  { english: "Margashirsha", sanskrit: "M\u0101rga\u015B\u012Br\u1E63a", sanskritDevanagari: "\u092E\u093E\u0930\u094D\u0917\u0936\u0940\u0930\u094D\u0937", hindi: "\u092E\u093E\u0930\u094D\u0917\u0936\u0940\u0930\u094D\u0937" },
  { english: "Pausha", sanskrit: "Pau\u1E63a", sanskritDevanagari: "\u092A\u094C\u0937", hindi: "\u092A\u094C\u0937" },
  { english: "Magha", sanskrit: "M\u0101gha", sanskritDevanagari: "\u092E\u093E\u0918", hindi: "\u092E\u093E\u0918" },
  { english: "Phalguna", sanskrit: "Ph\u0101lguna", sanskritDevanagari: "\u092B\u093E\u0932\u094D\u0917\u0941\u0928", hindi: "\u092B\u093E\u0932\u094D\u0917\u0941\u0928" }
];
var SAMVATSARAS = [
  "Prabhava",
  "Vibhava",
  "Shukla",
  "Pramodoota",
  "Prajothpatti",
  "Angirasa",
  "Shrimukha",
  "Bhava",
  "Yuva",
  "Dhatri",
  "Ishwara",
  "Bahudhanya",
  "Pramathi",
  "Vikrama",
  "Vrisha",
  "Chitrabhanu",
  "Svabhanu",
  "Tarana",
  "Parthiva",
  "Vyaya",
  "Sarvajit",
  "Sarvadhari",
  "Virodhi",
  "Vikriti",
  "Khara",
  "Nandana",
  "Vijaya",
  "Jaya",
  "Manmatha",
  "Durmukhi",
  "Hevilambi",
  "Vilambi",
  "Vikari",
  "Sharvari",
  "Plava",
  "Shubhakrit",
  "Shobhakrit",
  "Krodhi",
  "Vishwavasu",
  "Parabhava",
  "Plavanga",
  "Kilaka",
  "Saumya",
  "Sadharana",
  "Virodhikrit",
  "Paridhavi",
  "Pramadicha",
  "Ananda",
  "Rakshasa",
  "Nala",
  "Pingala",
  "Kalayukti",
  "Siddharthi",
  "Raudri",
  "Durmathi",
  "Dundubhi",
  "Rudhirodgari",
  "Raktakshi",
  "Krodhana",
  "Akshaya"
];
var RITUS = [
  { english: "Vasanta (Spring)", sanskrit: "Vasanta", sanskritDevanagari: "\u0935\u0938\u0928\u094D\u0924", hindi: "\u0935\u0938\u0902\u0924", rashiPair: "Meena\u2013Mesha" },
  { english: "Grishma (Summer)", sanskrit: "Gr\u012B\u1E63ma", sanskritDevanagari: "\u0917\u094D\u0930\u0940\u0937\u094D\u092E", hindi: "\u0917\u094D\u0930\u0940\u0937\u094D\u092E", rashiPair: "Vrishabha\u2013Mithuna" },
  { english: "Varsha (Monsoon)", sanskrit: "Var\u1E63\u0101", sanskritDevanagari: "\u0935\u0930\u094D\u0937\u093E", hindi: "\u0935\u0930\u094D\u0937\u093E", rashiPair: "Karka\u2013Simha" },
  { english: "Sharad (Autumn)", sanskrit: "\u015Aarad", sanskritDevanagari: "\u0936\u0930\u0926\u094D", hindi: "\u0936\u0930\u0926", rashiPair: "Kanya\u2013Tula" },
  { english: "Hemanta (Pre-Winter)", sanskrit: "Hemanta", sanskritDevanagari: "\u0939\u0947\u092E\u0928\u094D\u0924", hindi: "\u0939\u0947\u092E\u0902\u0924", rashiPair: "Vrishchika\u2013Dhanu" },
  { english: "Shishira (Winter)", sanskrit: "\u015Ai\u015Bira", sanskritDevanagari: "\u0936\u093F\u0936\u093F\u0930", hindi: "\u0936\u093F\u0936\u093F\u0930", rashiPair: "Makara\u2013Kumbha" }
];

// src/engine/panchang/panchangCore.ts
function tithiAngleAt(jdUtc) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const sun = computeSolarApparentLongitude(jdTt);
  const moon = computeLunarApparentLongitude(jdTt);
  return normalizeDeg(moon - sun);
}
function siderealMoonAt(jdUtc, ayanamshaId) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const moon = computeLunarApparentLongitude(jdTt);
  return tropicalToSidereal(moon, jdTt, ayanamshaId);
}
function yogaAngleAt(jdUtc, ayanamshaId) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const sunSid = tropicalToSidereal(computeSolarApparentLongitude(jdTt), jdTt, ayanamshaId);
  const moonSid = tropicalToSidereal(computeLunarApparentLongitude(jdTt), jdTt, ayanamshaId);
  return normalizeDeg(sunSid + moonSid);
}
function solveElementWindow(angleFn, spanDeg, totalDivs, jdUtc, maxSearchDays, timeZone) {
  const angle = angleFn(jdUtc);
  const idx = Math.floor(angle / spanDeg) % totalDivs;
  const startBoundary = idx * spanDeg;
  const endBoundary = (idx + 1) % totalDivs * spanDeg;
  const startJd = findPrevAngleCrossing(angleFn, startBoundary, jdUtc, maxSearchDays, 0.04, 1e-7) ?? jdUtc - 0.5;
  const endJd = findNextAngleCrossing(angleFn, endBoundary, jdUtc, maxSearchDays, 0.04, 1e-7) ?? jdUtc + 0.5;
  const sD = jdToDate(startJd);
  const eD = jdToDate(endJd);
  const durationSeconds = Math.max(1, (endJd - startJd) * 86400);
  const elapsedSeconds = Math.max(0, (jdUtc - startJd) * 86400);
  const remainingSeconds = Math.max(0, (endJd - jdUtc) * 86400);
  return {
    idx,
    angle,
    startUtcIso: sD.toISOString(),
    startLocalFormatted: formatInTimezone(sD, timeZone, true),
    endUtcIso: eD.toISOString(),
    endLocalFormatted: formatInTimezone(eD, timeZone, true),
    durationSeconds,
    elapsedSeconds,
    remainingSeconds,
    completionPercent: Math.min(100, Math.max(0, elapsedSeconds / durationSeconds * 100))
  };
}
function getBhadraLoka(moonRashiNumber) {
  if ([4, 5, 11, 12].includes(moonRashiNumber)) return "Mrityu (Earth)";
  if ([1, 2, 3, 8].includes(moonRashiNumber)) return "Swarga";
  return "Patala";
}
function quickPanchangAtJd(jdUtc, ayanamshaId) {
  const tAngle = tithiAngleAt(jdUtc);
  const tIdx = Math.floor(tAngle / 12) % 30;
  const kIdx = Math.floor(tAngle / 6) % 60;
  const moonSid = siderealMoonAt(jdUtc, ayanamshaId);
  const nIdx = Math.floor(moonSid / (360 / 27)) % 27;
  const pada = Math.floor((moonSid - nIdx * (360 / 27)) / (360 / 108)) % 4 + 1;
  const yAngle = yogaAngleAt(jdUtc, ayanamshaId);
  const yIdx = Math.floor(yAngle / (360 / 27)) % 27;
  return {
    tithi: TITHIS[tIdx],
    nakshatra: NAKSHATRAS[nIdx],
    pada,
    yoga: NITYA_YOGAS[yIdx],
    karana: getKaranaMetaForHalfTithi(kIdx)
  };
}
function computeVaarForSunrise(prevSunriseJd, timeZone) {
  const sunriseDate = jdToDate(prevSunriseJd);
  const weekdayShort = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short"
  }).format(sunriseDate);
  const map = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6
  };
  return VAARS[map[weekdayShort] ?? sunriseDate.getUTCDay()];
}
function computePanchangAt(date, latitudeDeg, longitudeDeg, timeZone, ayanamshaId = "LAHIRI") {
  const jdUtc = dateToJD(date);
  const { jdTt } = jdUtcToTt(jdUtc);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);
  const tWin = solveElementWindow(tithiAngleAt, 12, 30, jdUtc, 2, timeZone);
  const tithi = {
    meta: TITHIS[tWin.idx],
    startUtcIso: tWin.startUtcIso,
    startLocalFormatted: tWin.startLocalFormatted,
    endUtcIso: tWin.endUtcIso,
    endLocalFormatted: tWin.endLocalFormatted,
    durationSeconds: tWin.durationSeconds,
    elapsedSeconds: tWin.elapsedSeconds,
    remainingSeconds: tWin.remainingSeconds,
    completionPercent: tWin.completionPercent,
    previous: TITHIS[(tWin.idx + 29) % 30],
    next: TITHIS[(tWin.idx + 1) % 30]
  };
  const vaarMeta = computeVaarForSunrise(bounds.prevSunriseJd, timeZone);
  const sunriseD = jdToDate(bounds.prevSunriseJd);
  const sunsetD = jdToDate(bounds.sunsetJd);
  const moonFn = (jd) => siderealMoonAt(jd, ayanamshaId);
  const nWin = solveElementWindow(moonFn, 360 / 27, 27, jdUtc, 2, timeZone);
  const nakshatra = {
    meta: NAKSHATRAS[nWin.idx],
    startUtcIso: nWin.startUtcIso,
    startLocalFormatted: nWin.startLocalFormatted,
    endUtcIso: nWin.endUtcIso,
    endLocalFormatted: nWin.endLocalFormatted,
    durationSeconds: nWin.durationSeconds,
    elapsedSeconds: nWin.elapsedSeconds,
    remainingSeconds: nWin.remainingSeconds,
    completionPercent: nWin.completionPercent,
    previous: NAKSHATRAS[(nWin.idx + 26) % 27],
    next: NAKSHATRAS[(nWin.idx + 1) % 27]
  };
  const pWin = solveElementWindow(moonFn, 360 / 108, 108, jdUtc, 0.8, timeZone);
  const globalPada0 = pWin.idx;
  const nakIdxForPada = Math.floor(globalPada0 / 4);
  const padaInNak0 = globalPada0 % 4;
  const pada = {
    padaNumber: padaInNak0 + 1,
    globalPadaNumber: globalPada0 + 1,
    syllable: NAKSHATRAS[nakIdxForPada].padas[padaInNak0],
    nakshatra: NAKSHATRAS[nakIdxForPada],
    moonSiderealDeg: pWin.angle,
    startUtcIso: pWin.startUtcIso,
    startLocalFormatted: pWin.startLocalFormatted,
    endUtcIso: pWin.endUtcIso,
    endLocalFormatted: pWin.endLocalFormatted,
    durationSeconds: pWin.durationSeconds,
    elapsedSeconds: pWin.elapsedSeconds,
    remainingSeconds: pWin.remainingSeconds,
    completionPercent: pWin.completionPercent,
    previousGlobalPada: (globalPada0 + 107) % 108 + 1,
    nextGlobalPada: (globalPada0 + 1) % 108 + 1
  };
  const yogaFn = (jd) => yogaAngleAt(jd, ayanamshaId);
  const yWin = solveElementWindow(yogaFn, 360 / 27, 27, jdUtc, 2, timeZone);
  const yoga = {
    meta: NITYA_YOGAS[yWin.idx],
    startUtcIso: yWin.startUtcIso,
    startLocalFormatted: yWin.startLocalFormatted,
    endUtcIso: yWin.endUtcIso,
    endLocalFormatted: yWin.endLocalFormatted,
    durationSeconds: yWin.durationSeconds,
    elapsedSeconds: yWin.elapsedSeconds,
    remainingSeconds: yWin.remainingSeconds,
    completionPercent: yWin.completionPercent,
    previous: NITYA_YOGAS[(yWin.idx + 26) % 27],
    next: NITYA_YOGAS[(yWin.idx + 1) % 27]
  };
  const kWin = solveElementWindow(tithiAngleAt, 6, 60, jdUtc, 1, timeZone);
  const karanaMeta = getKaranaMetaForHalfTithi(kWin.idx);
  const moonRashi = RASHIS[Math.floor(pWin.angle / 30) % 12];
  const sunSid = tropicalToSidereal(computeSolarApparentLongitude(jdTt), jdTt, ayanamshaId);
  const sunRashi = RASHIS[Math.floor(sunSid / 30) % 12];
  const karana = {
    meta: karanaMeta,
    halfTithiIndex: kWin.idx + 1,
    bhadraLoka: karanaMeta.isBhadra ? getBhadraLoka(moonRashi.number) : null,
    startUtcIso: kWin.startUtcIso,
    startLocalFormatted: kWin.startLocalFormatted,
    endUtcIso: kWin.endUtcIso,
    endLocalFormatted: kWin.endLocalFormatted,
    durationSeconds: kWin.durationSeconds,
    elapsedSeconds: kWin.elapsedSeconds,
    remainingSeconds: kWin.remainingSeconds,
    completionPercent: kWin.completionPercent,
    previous: getKaranaMetaForHalfTithi(kWin.idx - 1),
    next: getKaranaMetaForHalfTithi(kWin.idx + 1)
  };
  return {
    tithi,
    vaar: {
      ...vaarMeta,
      sunriseLocalFormatted: formatInTimezone(sunriseD, timeZone, true),
      sunsetLocalFormatted: formatInTimezone(sunsetD, timeZone, true)
    },
    nakshatra,
    pada,
    yoga,
    karana,
    moonRashi,
    sunRashi,
    atSunrise: quickPanchangAtJd(bounds.prevSunriseJd, ayanamshaId),
    atSunset: quickPanchangAtJd(bounds.sunsetJd, ayanamshaId)
  };
}
function computeDailyPanchangTransitions(dateStr, timeZone, ayanamshaId = "LAHIRI") {
  const midnight = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnight);
  const endJd = startJd + 1;
  const buildList = (angleFn, spanDeg, totalDivs, mapper) => {
    const crossings = findAllGridCrossings(angleFn, spanDeg, totalDivs, startJd, endJd, 1 / 48);
    const list = [];
    let cursor = startJd;
    const pushSegment = (sJd, eJd, idx) => {
      const sD = jdToDate(sJd);
      const eD = jdToDate(eJd);
      const mapped = mapper((idx % totalDivs + totalDivs) % totalDivs);
      list.push({
        meta: mapped.meta,
        extraLabel: mapped.extraLabel,
        startUtcIso: sD.toISOString(),
        startLocalFormatted: formatInTimezone(sD, timeZone, true),
        endUtcIso: eD.toISOString(),
        endLocalFormatted: formatInTimezone(eD, timeZone, true),
        durationSeconds: Math.max(0, (eJd - sJd) * 86400)
      });
    };
    for (const c of crossings) {
      if (c.jd > cursor) {
        pushSegment(cursor, c.jd, c.fromIndex);
        cursor = c.jd;
      }
    }
    if (cursor < endJd) {
      const midIdx = Math.floor(angleFn(0.5 * (cursor + endJd)) / spanDeg) % totalDivs;
      pushSegment(cursor, endJd, midIdx);
    }
    if (list.length > 0) {
      const firstIdx = Math.floor(angleFn(startJd + 1e-4) / spanDeg) % totalDivs;
      const trueStart = findPrevAngleCrossing(
        angleFn,
        firstIdx * spanDeg,
        startJd + 1e-4,
        2,
        0.04,
        1e-7
      );
      if (trueStart !== null) {
        const d = jdToDate(trueStart);
        list[0].startUtcIso = d.toISOString();
        list[0].startLocalFormatted = formatInTimezone(d, timeZone, true);
        list[0].durationSeconds = Math.max(0, (dateToJD(new Date(list[0].endUtcIso)) - trueStart) * 86400);
      }
      const lastEndJd = dateToJD(new Date(list[list.length - 1].endUtcIso));
      if (Math.abs(lastEndJd - endJd) < 1e-4) {
        const lastIdx = Math.floor(angleFn(endJd - 1e-4) / spanDeg) % totalDivs;
        const trueEnd = findNextAngleCrossing(
          angleFn,
          (lastIdx + 1) % totalDivs * spanDeg,
          endJd - 1e-4,
          2,
          0.04,
          1e-7
        );
        if (trueEnd !== null) {
          const d = jdToDate(trueEnd);
          const sJd = dateToJD(new Date(list[list.length - 1].startUtcIso));
          list[list.length - 1].endUtcIso = d.toISOString();
          list[list.length - 1].endLocalFormatted = formatInTimezone(d, timeZone, true);
          list[list.length - 1].durationSeconds = Math.max(0, (trueEnd - sJd) * 86400);
        }
      }
    }
    return list;
  };
  const moonFn = (jd) => siderealMoonAt(jd, ayanamshaId);
  const yogaFn = (jd) => yogaAngleAt(jd, ayanamshaId);
  return {
    tithis: buildList(tithiAngleAt, 12, 30, (idx) => ({ meta: TITHIS[idx] })),
    nakshatras: buildList(moonFn, 360 / 27, 27, (idx) => ({ meta: NAKSHATRAS[idx] })),
    padas: buildList(moonFn, 360 / 108, 108, (idx) => {
      const nak = NAKSHATRAS[Math.floor(idx / 4)];
      const pNum = idx % 4 + 1;
      return {
        meta: {
          padaNumber: pNum,
          globalPada: idx + 1,
          nakshatra: nak,
          syllable: nak.padas[pNum - 1]
        },
        extraLabel: `${nak.english} Pada ${pNum} (${nak.padas[pNum - 1]})`
      };
    }),
    yogas: buildList(yogaFn, 360 / 27, 27, (idx) => ({ meta: NITYA_YOGAS[idx] })),
    karanas: buildList(tithiAngleAt, 6, 60, (idx) => {
      const k = getKaranaMetaForHalfTithi(idx);
      return { meta: k, extraLabel: k.isBhadra ? "Bhadra Active" : void 0 };
    })
  };
}

// src/engine/muhurta/choghadiya.ts
var CHOGHADIYA_META = {
  Amrit: { name: "Amrit", sanskrit: "Am\u1E5Bta", hindi: "\u0905\u092E\u0943\u0924", lord: "Chandra", classification: "Auspicious" },
  Shubh: { name: "Shubh", sanskrit: "\u015Aubha", hindi: "\u0936\u0941\u092D", lord: "Guru", classification: "Auspicious" },
  Labh: { name: "Labh", sanskrit: "L\u0101bha", hindi: "\u0932\u093E\u092D", lord: "Budha", classification: "Auspicious" },
  Chal: { name: "Chal", sanskrit: "Cala", hindi: "\u091A\u0932", lord: "Shukra", classification: "Neutral" },
  Rog: { name: "Rog", sanskrit: "Roga", hindi: "\u0930\u094B\u0917", lord: "Mangal", classification: "Inauspicious" },
  Kaal: { name: "Kaal", sanskrit: "K\u0101la", hindi: "\u0915\u093E\u0932", lord: "Shani", classification: "Inauspicious" },
  Udveg: { name: "Udveg", sanskrit: "Udvega", hindi: "\u0909\u0926\u094D\u0935\u0947\u0917", lord: "Surya", classification: "Inauspicious" }
};
var DAY_SEQUENCE_BY_VAAR = [
  ["Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog", "Udveg"],
  // Sunday
  ["Amrit", "Kaal", "Shubh", "Rog", "Udveg", "Chal", "Labh", "Amrit"],
  // Monday
  ["Rog", "Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog"],
  // Tuesday
  ["Labh", "Amrit", "Kaal", "Shubh", "Rog", "Udveg", "Chal", "Labh"],
  // Wednesday
  ["Shubh", "Rog", "Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh"],
  // Thursday
  ["Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog", "Udveg", "Chal"],
  // Friday
  ["Kaal", "Shubh", "Rog", "Udveg", "Chal", "Labh", "Amrit", "Kaal"]
  // Saturday
];
var NIGHT_SEQUENCE_BY_VAAR = [
  ["Shubh", "Amrit", "Chal", "Rog", "Kaal", "Labh", "Udveg", "Shubh"],
  // Sunday
  ["Chal", "Rog", "Kaal", "Labh", "Udveg", "Shubh", "Amrit", "Chal"],
  // Monday
  ["Kaal", "Labh", "Udveg", "Shubh", "Amrit", "Chal", "Rog", "Kaal"],
  // Tuesday
  ["Udveg", "Shubh", "Amrit", "Chal", "Rog", "Kaal", "Labh", "Udveg"],
  // Wednesday
  ["Amrit", "Chal", "Rog", "Kaal", "Labh", "Udveg", "Shubh", "Amrit"],
  // Thursday
  ["Rog", "Kaal", "Labh", "Udveg", "Shubh", "Amrit", "Chal", "Rog"],
  // Friday
  ["Labh", "Udveg", "Shubh", "Amrit", "Chal", "Rog", "Kaal", "Labh"]
  // Saturday
];
function fmtDur(seconds) {
  const m = Math.round(seconds / 60);
  const h = Math.floor(m / 60);
  const min = m % 60;
  return h > 0 ? `${h}h ${String(min).padStart(2, "0")}m` : `${min}m`;
}
function computeChoghadiyaAt(date, latitudeDeg, longitudeDeg, timeZone) {
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);
  const vaar = computeVaarForSunrise(bounds.prevSunriseJd, timeZone);
  const dayStep = (bounds.sunsetJd - bounds.prevSunriseJd) / 8;
  const nightStep = (bounds.nextSunriseJd - bounds.sunsetJd) / 8;
  const dayNames = DAY_SEQUENCE_BY_VAAR[vaar.index];
  const nightNames = NIGHT_SEQUENCE_BY_VAAR[vaar.index];
  const buildSegments = (names, baseJd, stepJd, period) => names.map((name, i) => {
    const sJd = baseJd + i * stepJd;
    const eJd = baseJd + (i + 1) * stepJd;
    const sD = jdToDate(sJd);
    const eD = jdToDate(eJd);
    const isCurrent = jdUtc >= sJd && jdUtc < eJd;
    const durSec = (eJd - sJd) * 86400;
    return {
      index: i + 1,
      period,
      meta: CHOGHADIYA_META[name],
      startUtcIso: sD.toISOString(),
      startLocalFormatted: formatInTimezone(sD, timeZone, true),
      endUtcIso: eD.toISOString(),
      endLocalFormatted: formatInTimezone(eD, timeZone, true),
      durationSeconds: durSec,
      durationFormatted: fmtDur(durSec),
      isCurrent,
      remainingSeconds: isCurrent ? Math.max(0, (eJd - jdUtc) * 86400) : null
    };
  });
  const day = buildSegments(dayNames, bounds.prevSunriseJd, dayStep, "Day");
  const night = buildSegments(nightNames, bounds.sunsetJd, nightStep, "Night");
  const all = [...day, ...night];
  const currIdx = Math.max(0, all.findIndex((c) => c.isCurrent));
  const current = all[currIdx];
  const next = all[(currIdx + 1) % all.length];
  return {
    vaarEnglish: vaar.english,
    day,
    night,
    current,
    next
  };
}

// src/engine/muhurta/muhurta.ts
var TRADITION_PROFILES = {
  DRIK_NORTH_PURNIMANTA: {
    id: "DRIK_NORTH_PURNIMANTA",
    name: "Drik Ganita \u2014 North Indian (Purnimanta)",
    lunarMonthSystem: "Purnimanta",
    ayanamshaDefault: "LAHIRI",
    pradoshRule: "Sunset to Sunset + 3 Proportional Muhurtas (~2h 24m)",
    brahmaMuhurtaRule: "14th Muhurta of Ratrimana (2 proportional Muhurtas before Sunrise)",
    abhijitWednesdayNote: "Traditional warning on Wednesday (Budhavara) noted explicitly."
  },
  DRIK_SOUTH_AMANTA: {
    id: "DRIK_SOUTH_AMANTA",
    name: "Drik Ganita \u2014 South Indian (Amanta)",
    lunarMonthSystem: "Amanta",
    ayanamshaDefault: "LAHIRI",
    pradoshRule: "Sunset - 1.5 Muhurta to Sunset + 1.5 Muhurta (Madhyastha Pradosh)",
    brahmaMuhurtaRule: "Fixed 96 min to 48 min before local Sunrise",
    abhijitWednesdayNote: "Traditional warning on Wednesday (Budhavara) noted explicitly."
  },
  SURYA_SIDDHANTA_TRADITIONAL: {
    id: "SURYA_SIDDHANTA_TRADITIONAL",
    name: "Surya Siddhanta \u2014 Traditional Convention",
    lunarMonthSystem: "Purnimanta",
    ayanamshaDefault: "SURYA_SIDDHANTA",
    pradoshRule: "Sunset to Sunset + 6 Ghatis",
    brahmaMuhurtaRule: "4 Ghatis to 2 Ghatis before local Sunrise",
    abhijitWednesdayNote: "Abhijit omitted on Wednesdays in Yatra Muhurta."
  }
};
var VARJYAM_START_GHATI_27 = [
  50,
  24,
  30,
  40,
  14,
  21,
  30,
  20,
  32,
  30,
  20,
  18,
  21,
  20,
  14,
  14,
  10,
  14,
  56,
  24,
  20,
  10,
  10,
  18,
  16,
  24,
  30
];
var AMRIT_KAAL_START_GHATI_27 = VARJYAM_START_GHATI_27.map(
  (v) => (v + 24) % 60
);
function buildWindow(id, name, sanskritName, hindiName, category, ruleCitation, sJd, eJd, refJd, timeZone, note) {
  const sD = jdToDate(sJd);
  const eD = jdToDate(eJd);
  const durSec = Math.max(0, (eJd - sJd) * 86400);
  const mins = Math.round(durSec / 60);
  const isActive = refJd >= sJd && refJd < eJd;
  return {
    id,
    name,
    sanskritName,
    hindiName,
    category,
    ruleCitation,
    startUtcIso: sD.toISOString(),
    startLocalFormatted: formatInTimezone(sD, timeZone, true),
    endUtcIso: eD.toISOString(),
    endLocalFormatted: formatInTimezone(eD, timeZone, true),
    durationSeconds: durSec,
    durationFormatted: mins >= 60 ? `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m` : `${mins}m`,
    isActiveNow: isActive,
    remainingSeconds: isActive ? Math.max(0, (eJd - refJd) * 86400) : null,
    note
  };
}
function computeMuhurtasAt(date, latitudeDeg, longitudeDeg, timeZone, profileId = "DRIK_NORTH_PURNIMANTA", ayanamshaOverride) {
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamsha = ayanamshaOverride ?? profile.ayanamshaDefault;
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);
  const panchang = computePanchangAt(date, latitudeDeg, longitudeDeg, timeZone, ayanamsha);
  const wd = panchang.vaar.index;
  const dinaDays = bounds.sunsetJd - bounds.prevSunriseJd;
  const ratriDays = bounds.nextSunriseJd - bounds.sunsetJd;
  const dayMuh = dinaDays / 15;
  const nightMuh = ratriDays / 15;
  const day8 = dinaDays / 8;
  const night8 = ratriDays / 8;
  const auspicious = [];
  const inauspicious = [];
  auspicious.push(
    buildWindow(
      "abhijit",
      "Abhijit Muhurta",
      "Abhijit Muh\u016Brta",
      "\u0905\u092D\u093F\u091C\u093F\u0924 \u092E\u0941\u0939\u0942\u0930\u094D\u0924",
      "Auspicious",
      "8th Muhurta (midpoint) of Dinamana (7/15 to 8/15 from Sunrise)",
      bounds.prevSunriseJd + 7 * dayMuh,
      bounds.prevSunriseJd + 8 * dayMuh,
      jdUtc,
      timeZone,
      wd === 3 ? profile.abhijitWednesdayNote : void 0
    )
  );
  if (profileId === "DRIK_SOUTH_AMANTA") {
    auspicious.push(
      buildWindow(
        "brahma",
        "Brahma Muhurta",
        "Br\u0101hma Muh\u016Brta",
        "\u092C\u094D\u0930\u0939\u094D\u092E \u092E\u0941\u0939\u0942\u0930\u094D\u0924",
        "Auspicious",
        "96m to 48m before local Sunrise (Drik South Fixed Muhurta rule)",
        bounds.nextSunriseJd - 96 / 1440,
        bounds.nextSunriseJd - 48 / 1440,
        jdUtc,
        timeZone
      )
    );
  } else {
    auspicious.push(
      buildWindow(
        "brahma",
        "Brahma Muhurta",
        "Br\u0101hma Muh\u016Brta",
        "\u092C\u094D\u0930\u0939\u094D\u092E \u092E\u0941\u0939\u0942\u0930\u094D\u0924",
        "Auspicious",
        "14th Muhurta of Ratrimana (13/15 to 14/15 of Night)",
        bounds.sunsetJd + 13 * nightMuh,
        bounds.sunsetJd + 14 * nightMuh,
        jdUtc,
        timeZone
      )
    );
  }
  auspicious.push(
    buildWindow(
      "godhuli",
      "Godhuli Muhurta",
      "Godh\u016Bli Muh\u016Brta",
      "\u0917\u094B\u0927\u0942\u0932\u093F \u092E\u0941\u0939\u0942\u0930\u094D\u0924",
      "Auspicious",
      "12 minutes before to 12 minutes after local Sunset",
      bounds.sunsetJd - 12 / 1440,
      bounds.sunsetJd + 12 / 1440,
      jdUtc,
      timeZone
    )
  );
  auspicious.push(
    buildWindow(
      "vijay",
      "Vijay Muhurta",
      "Vijaya Muh\u016Brta",
      "\u0935\u093F\u091C\u092F \u092E\u0941\u0939\u0942\u0930\u094D\u0924",
      "Auspicious",
      "11th Muhurta of Dinamana (10/15 to 11/15 from Sunrise)",
      bounds.prevSunriseJd + 10 * dayMuh,
      bounds.prevSunriseJd + 11 * dayMuh,
      jdUtc,
      timeZone
    )
  );
  auspicious.push(
    buildWindow(
      "nishita",
      "Nishita Kaal",
      "Ni\u015B\u012Btha K\u0101la",
      "\u0928\u093F\u0936\u0940\u0925 \u0915\u093E\u0932",
      "Auspicious",
      "8th Muhurta (midpoint) of Ratrimana (7/15 to 8/15 from Sunset)",
      bounds.sunsetJd + 7 * nightMuh,
      bounds.sunsetJd + 8 * nightMuh,
      jdUtc,
      timeZone
    )
  );
  const pradoshStart = profileId === "DRIK_SOUTH_AMANTA" ? bounds.sunsetJd - 1.5 * nightMuh : bounds.sunsetJd;
  const pradoshEnd = profileId === "DRIK_SOUTH_AMANTA" ? bounds.sunsetJd + 1.5 * nightMuh : bounds.sunsetJd + 3 * nightMuh;
  auspicious.push(
    buildWindow(
      "pradosh",
      "Pradosh Kaal",
      "Prado\u1E63a K\u0101la",
      "\u092A\u094D\u0930\u0926\u094B\u0937 \u0915\u093E\u0932",
      "Auspicious",
      profile.pradoshRule,
      pradoshStart,
      pradoshEnd,
      jdUtc,
      timeZone
    )
  );
  const nakStartJd = dateToJD(new Date(panchang.nakshatra.startUtcIso));
  const nakEndJd = dateToJD(new Date(panchang.nakshatra.endUtcIso));
  const nakSpanJd = nakEndJd - nakStartJd;
  const nakIdx0 = panchang.nakshatra.meta.number - 1;
  const amritStartFrac = AMRIT_KAAL_START_GHATI_27[nakIdx0] / 60;
  const amritEndFrac = amritStartFrac + 4 / 60;
  auspicious.push(
    buildWindow(
      "amrit_kaal",
      "Amrit Kaal",
      "Am\u1E5Bta K\u0101la",
      "\u0905\u092E\u0943\u0924 \u0915\u093E\u0932",
      "Auspicious",
      `Nakshatra ${panchang.nakshatra.meta.english} Amrit offset (${AMRIT_KAAL_START_GHATI_27[nakIdx0]}\u2013${AMRIT_KAAL_START_GHATI_27[nakIdx0] + 4} Ghatis of Nakshatra)`,
      nakStartJd + amritStartFrac * nakSpanJd,
      nakStartJd + amritEndFrac * nakSpanJd,
      jdUtc,
      timeZone
    )
  );
  const rahuSlot = [8, 2, 7, 5, 6, 4, 3][wd] - 1;
  inauspicious.push(
    buildWindow(
      "rahu_kaal",
      "Rahu Kaal",
      "R\u0101hu K\u0101la",
      "\u0930\u093E\u0939\u0941 \u0915\u093E\u0932",
      "Inauspicious",
      `Slot ${rahuSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + rahuSlot * day8,
      bounds.prevSunriseJd + (rahuSlot + 1) * day8,
      jdUtc,
      timeZone
    )
  );
  const yamaSlot = [5, 4, 3, 2, 1, 7, 6][wd] - 1;
  inauspicious.push(
    buildWindow(
      "yamaganda",
      "Yamaganda",
      "Yamaga\u1E47\u1E0Da",
      "\u092F\u092E\u0917\u0923\u094D\u0921",
      "Inauspicious",
      `Slot ${yamaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + yamaSlot * day8,
      bounds.prevSunriseJd + (yamaSlot + 1) * day8,
      jdUtc,
      timeZone
    )
  );
  const gulikaSlot = [7, 6, 5, 4, 3, 2, 1][wd] - 1;
  inauspicious.push(
    buildWindow(
      "gulika_day",
      "Gulika Kaal (Day)",
      "Gulika K\u0101la (Diva)",
      "\u0917\u0941\u0932\u093F\u0915 \u0915\u093E\u0932 (\u0926\u093F\u0928)",
      "Inauspicious",
      `Slot ${gulikaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + gulikaSlot * day8,
      bounds.prevSunriseJd + (gulikaSlot + 1) * day8,
      jdUtc,
      timeZone
    )
  );
  const gulikaNightSlot = [3, 2, 1, 7, 6, 5, 4][wd] - 1;
  inauspicious.push(
    buildWindow(
      "gulika_night",
      "Gulika Kaal (Night)",
      "Gulika K\u0101la (R\u0101tri)",
      "\u0917\u0941\u0932\u093F\u0915 \u0915\u093E\u0932 (\u0930\u093E\u0924\u094D\u0930\u093F)",
      "Inauspicious",
      `Slot ${gulikaNightSlot + 1}/8 of Ratrimana for ${panchang.vaar.english}`,
      bounds.sunsetJd + gulikaNightSlot * night8,
      bounds.sunsetJd + (gulikaNightSlot + 1) * night8,
      jdUtc,
      timeZone
    )
  );
  const durSlots = {
    0: [14],
    // Sun
    1: [9, 12],
    // Mon
    2: [4],
    // Tue (+ night slot 7)
    3: [8],
    // Wed
    4: [6, 12],
    // Thu
    5: [4, 9],
    // Fri
    6: [1, 2]
    // Sat
  };
  durSlots[wd].forEach((slot1, idx) => {
    inauspicious.push(
      buildWindow(
        `dur_muhurta_${idx + 1}`,
        `Dur Muhurta ${durSlots[wd].length > 1 ? idx + 1 : ""}`.trim(),
        "Durmuh\u016Brta",
        "\u0926\u0941\u0930\u094D\u092E\u0941\u0939\u0942\u0930\u094D\u0924",
        "Inauspicious",
        `Day Muhurta ${slot1}/15 for ${panchang.vaar.english} (Muhurta Chintamani)`,
        bounds.prevSunriseJd + (slot1 - 1) * dayMuh,
        bounds.prevSunriseJd + slot1 * dayMuh,
        jdUtc,
        timeZone
      )
    );
  });
  const varjStartFrac = VARJYAM_START_GHATI_27[nakIdx0] / 60;
  const varjEndFrac = varjStartFrac + 4 / 60;
  inauspicious.push(
    buildWindow(
      "varjyam",
      "Varjyam (Tyajya)",
      "Varjyam",
      "\u0935\u0930\u094D\u091C\u094D\u092F\u092E\u094D",
      "Inauspicious",
      `Nakshatra ${panchang.nakshatra.meta.english} Varjyam (${VARJYAM_START_GHATI_27[nakIdx0]}\u2013${VARJYAM_START_GHATI_27[nakIdx0] + 4} Ghatis of Nakshatra)`,
      nakStartJd + varjStartFrac * nakSpanJd,
      nakStartJd + varjEndFrac * nakSpanJd,
      jdUtc,
      timeZone
    )
  );
  if (panchang.karana.meta.isBhadra) {
    inauspicious.push(
      buildWindow(
        "bhadra",
        `Bhadra (${panchang.karana.bhadraLoka})`,
        "Bhadr\u0101 (Vi\u1E63\u1E6Di Kara\u1E47a)",
        "\u092D\u0926\u094D\u0930\u093E (\u0935\u093F\u0937\u094D\u091F\u093F \u0915\u0930\u0923)",
        "Inauspicious",
        `Vishti Karana active; Loka determined by Moon in ${panchang.moonRashi.sanskrit}`,
        dateToJD(new Date(panchang.karana.startUtcIso)),
        dateToJD(new Date(panchang.karana.endUtcIso)),
        jdUtc,
        timeZone
      )
    );
  }
  const kulikaSlot = [7, 6, 5, 4, 3, 2, 1][wd] - 1;
  const kantakaSlot = [6, 5, 4, 3, 2, 1, 7][wd] - 1;
  const yamaGhantakaSlot = [4, 3, 2, 1, 7, 6, 5][wd] - 1;
  const ardhaPraharaSlot = [3, 2, 1, 7, 6, 5, 4][wd] - 1;
  inauspicious.push(
    buildWindow(
      "kulika",
      "Kulika",
      "Kulika",
      "\u0915\u0941\u0932\u093F\u0915",
      "Inauspicious",
      `Slot ${kulikaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + kulikaSlot * day8,
      bounds.prevSunriseJd + (kulikaSlot + 1) * day8,
      jdUtc,
      timeZone
    ),
    buildWindow(
      "kantaka",
      "Kantaka (Mrityu)",
      "Ka\u1E47\u1E6Daka",
      "\u0915\u0902\u091F\u0915",
      "Inauspicious",
      `Slot ${kantakaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + kantakaSlot * day8,
      bounds.prevSunriseJd + (kantakaSlot + 1) * day8,
      jdUtc,
      timeZone
    ),
    buildWindow(
      "yama_ghantaka",
      "Yama Ghantaka",
      "Yamagha\u1E47\u1E6Daka",
      "\u092F\u092E\u0918\u0902\u091F\u0915",
      "Inauspicious",
      `Slot ${yamaGhantakaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + yamaGhantakaSlot * day8,
      bounds.prevSunriseJd + (yamaGhantakaSlot + 1) * day8,
      jdUtc,
      timeZone
    ),
    buildWindow(
      "ardha_prahara",
      "Ardha Prahara",
      "Ardhaprahara",
      "\u0905\u0930\u094D\u0927\u092A\u094D\u0930\u0939\u0930",
      "Inauspicious",
      `Slot ${ardhaPraharaSlot + 1}/8 of Dinamana for ${panchang.vaar.english}`,
      bounds.prevSunriseJd + ardhaPraharaSlot * day8,
      bounds.prevSunriseJd + (ardhaPraharaSlot + 1) * day8,
      jdUtc,
      timeZone
    )
  );
  return {
    profile,
    auspicious,
    inauspicious,
    activeAuspicious: auspicious.filter((m) => m.isActiveNow),
    activeInauspicious: inauspicious.filter((m) => m.isActiveNow)
  };
}

// src/engine/panchang/calendar.ts
function tithiAngleAtJd(jdUtc) {
  const { jdTt } = jdUtcToTt(jdUtc);
  return normalizeDeg(computeLunarApparentLongitude(jdTt) - computeSolarApparentLongitude(jdTt));
}
function sunSiderealAtJd(jdUtc, ayanamshaId) {
  const { jdTt } = jdUtcToTt(jdUtc);
  return tropicalToSidereal(computeSolarApparentLongitude(jdTt), jdTt, ayanamshaId);
}
function findSankranti(jdUtc, direction, timeZone, ayanamshaId) {
  const sunFn = (jd) => sunSiderealAtJd(jd, ayanamshaId);
  const currentLon = sunFn(jdUtc);
  const currentRashiIdx = Math.floor(currentLon / 30) % 12;
  const targetDeg = direction === "prev" ? currentRashiIdx * 30 : (currentRashiIdx + 1) % 12 * 30;
  const crossJd = direction === "prev" ? findPrevAngleCrossing(sunFn, targetDeg, jdUtc, 36, 0.5, 1e-6) : findNextAngleCrossing(sunFn, targetDeg, jdUtc, 36, 0.5, 1e-6);
  if (crossJd === null) return null;
  const enteredIdx = direction === "prev" ? currentRashiIdx : (currentRashiIdx + 1) % 12;
  const d = jdToDate(crossJd);
  return {
    rashiEntered: RASHIS[enteredIdx],
    utcIso: d.toISOString(),
    localFormatted: formatInTimezone(d, timeZone, true),
    jdUtc: crossJd
  };
}
function evaluateFestivalsAndVrats(tithiNum, paksha, amantaMonthIdx, purnimantaMonthIdx, solarRashiNum, nakshatraNum, vaarIdx) {
  const vrats = [];
  const festivals = [];
  const pakshaNum = paksha === "Shukla" ? tithiNum : tithiNum - 15;
  if (pakshaNum === 4) vrats.push(paksha === "Shukla" ? "Vinayaka Chaturthi" : "Sankashti Chaturthi");
  if (pakshaNum === 8) vrats.push(paksha === "Shukla" ? "Durga Ashtami" : "Kalashtami");
  if (pakshaNum === 9) vrats.push("Navami Tithi");
  if (pakshaNum === 10) vrats.push("Dashami Tithi");
  if (pakshaNum === 11) vrats.push("Ekadashi Vrat");
  if (pakshaNum === 13) vrats.push("Pradosh Vrat");
  if (tithiNum === 15) vrats.push("Purnima");
  if (tithiNum === 30) vrats.push("Amavasya");
  if (amantaMonthIdx === 0 && tithiNum === 1) {
    festivals.push({
      name: "Chaitra Shukla Pratipada (Ugadi / Gudi Padwa)",
      rule: "Chaitra Shukla Pratipada at Sunrise",
      tradition: "Pan-Indian Lunisolar New Year"
    });
  }
  if (amantaMonthIdx === 0 && tithiNum === 9) {
    festivals.push({
      name: "Rama Navami",
      rule: "Chaitra Shukla Navami (Madhyahna Vyapini)",
      tradition: "Smarta / Vaishnava"
    });
  }
  if (amantaMonthIdx === 1 && tithiNum === 3) {
    festivals.push({
      name: "Akshaya Tritiya",
      rule: "Vaishakha Shukla Tritiya",
      tradition: "Pan-Indian"
    });
  }
  if (amantaMonthIdx === 4 && tithiNum === 15) {
    festivals.push({
      name: "Raksha Bandhan / Shravana Purnima",
      rule: "Shravana Shukla Purnima",
      tradition: "Pan-Indian"
    });
  }
  if (amantaMonthIdx === 4 && tithiNum === 23) {
    festivals.push({
      name: "Krishna Janmashtami",
      rule: "Shravana (Amanta) / Bhadrapada (Purnimanta) Krishna Ashtami",
      tradition: "Smarta / Vaishnava"
    });
  }
  if (amantaMonthIdx === 5 && tithiNum === 4) {
    festivals.push({
      name: "Ganesh Chaturthi",
      rule: "Bhadrapada Shukla Chaturthi",
      tradition: "Pan-Indian"
    });
  }
  if (amantaMonthIdx === 6 && tithiNum === 10) {
    festivals.push({
      name: "Vijayadashami (Dussehra)",
      rule: "Ashwin Shukla Dashami",
      tradition: "Pan-Indian"
    });
  }
  if (amantaMonthIdx === 7 && tithiNum === 30) {
    festivals.push({
      name: "Deepavali (Lakshmi Puja)",
      rule: "Kartika Amavasya (Pradosh Vyapini)",
      tradition: "Pan-Indian"
    });
  }
  if (purnimantaMonthIdx === 10 && tithiNum === 29) {
    festivals.push({
      name: "Maha Shivaratri",
      rule: "Magha (Amanta) / Phalguna (Purnimanta) Krishna Chaturdashi (Nishita)",
      tradition: "Pan-Indian"
    });
  }
  if (amantaMonthIdx === 11 && tithiNum === 15) {
    festivals.push({
      name: "Holi / Phalguna Purnima",
      rule: "Phalguna Shukla Purnima",
      tradition: "Pan-Indian"
    });
  }
  if (solarRashiNum === 10 && tithiNum >= 1 && nakshatraNum >= 1 && vaarIdx >= 0) {
  }
  return { vrats, festivals };
}
function computeCalendarAt(date, latitudeDeg, longitudeDeg, timeZone, ayanamshaId = "LAHIRI", calendarConvention = "Purnimanta") {
  const jdUtc = dateToJD(date);
  const panchang = computePanchangAt(date, latitudeDeg, longitudeDeg, timeZone, ayanamshaId);
  const prevAmavasyaJd = findPrevAngleCrossing(tithiAngleAtJd, 0, jdUtc, 31, 0.2, 1e-6) ?? jdUtc - 15;
  const nextAmavasyaJd = findNextAngleCrossing(tithiAngleAtJd, 0, jdUtc, 31, 0.2, 1e-6) ?? jdUtc + 15;
  const sunRashiStart = Math.floor(sunSiderealAtJd(prevAmavasyaJd, ayanamshaId) / 30) % 12;
  const sunRashiEnd = Math.floor(sunSiderealAtJd(nextAmavasyaJd, ayanamshaId) / 30) % 12;
  const sankrantisInMonth = (sunRashiEnd - sunRashiStart + 12) % 12;
  const isAdhika = sankrantisInMonth === 0;
  const isKshaya = sankrantisInMonth >= 2;
  const amantaIdx = isAdhika ? (sunRashiStart + 1) % 12 : sunRashiEnd;
  const purnimantaIdx = panchang.tithi.meta.paksha === "Shukla" ? amantaIdx : (amantaIdx + 1) % 12;
  const amantaBase = LUNAR_MONTHS[amantaIdx];
  const purnimantaBase = LUNAR_MONTHS[purnimantaIdx];
  const amantaMonth = {
    ...amantaBase,
    english: `${isAdhika ? "Adhika " : ""}${amantaBase.english}`,
    sanskrit: `${isAdhika ? "Adhika " : ""}${amantaBase.sanskrit}`,
    hindi: `${isAdhika ? "\u0905\u0927\u093F\u0915 " : ""}${amantaBase.hindi}`,
    isAdhika,
    isKshaya
  };
  const purnimantaMonth = {
    ...purnimantaBase,
    english: `${isAdhika ? "Adhika " : ""}${purnimantaBase.english}`,
    sanskrit: `${isAdhika ? "Adhika " : ""}${purnimantaBase.sanskrit}`,
    hindi: `${isAdhika ? "\u0905\u0927\u093F\u0915 " : ""}${purnimantaBase.hindi}`,
    isAdhika,
    isKshaya
  };
  const gregYear = date.getUTCFullYear();
  const gregMonth = date.getUTCMonth() + 1;
  const beforeNewYear = gregMonth <= 3 && amantaIdx >= 10;
  const shakaSamvat = gregYear - (beforeNewYear ? 79 : 78);
  const vikramSamvat = shakaSamvat + 135;
  const samvIdx = ((shakaSamvat + 11) % 60 + 60) % 60;
  const sunRashiNum = panchang.sunRashi.number;
  const isUttarayana = [10, 11, 12, 1, 2, 3].includes(sunRashiNum);
  const rituIdxMap = {
    12: 0,
    1: 0,
    // Meena-Mesha -> Vasanta
    2: 1,
    3: 1,
    // Vrishabha-Mithuna -> Grishma
    4: 2,
    5: 2,
    // Karka-Simha -> Varsha
    6: 3,
    7: 3,
    // Kanya-Tula -> Sharad
    8: 4,
    9: 4,
    // Vrishchika-Dhanu -> Hemanta
    10: 5,
    11: 5
    // Makara-Kumbha -> Shishira
  };
  const ritu = RITUS[rituIdxMap[sunRashiNum] ?? 0];
  const prevSankranti = findSankranti(jdUtc, "prev", timeZone, ayanamshaId);
  const nextSankranti = findSankranti(jdUtc, "next", timeZone, ayanamshaId);
  const nextPurnimaJd = findNextAngleCrossing(tithiAngleAtJd, 180, jdUtc, 31, 0.2, 1e-6);
  const nextPurnima = nextPurnimaJd ? {
    kind: "Purnima",
    utcIso: jdToDate(nextPurnimaJd).toISOString(),
    localFormatted: formatInTimezone(jdToDate(nextPurnimaJd), timeZone, true)
  } : null;
  const nextAmavasyaDate = jdToDate(nextAmavasyaJd);
  const nextAmavasya = {
    kind: "Amavasya",
    utcIso: nextAmavasyaDate.toISOString(),
    localFormatted: formatInTimezone(nextAmavasyaDate, timeZone, true)
  };
  const { vrats, festivals } = evaluateFestivalsAndVrats(
    panchang.tithi.meta.number,
    panchang.tithi.meta.paksha,
    amantaIdx,
    purnimantaIdx,
    sunRashiNum,
    panchang.nakshatra.meta.number,
    panchang.vaar.index
  );
  return {
    amantaMonth,
    purnimantaMonth,
    activeMonthName: calendarConvention === "Purnimanta" ? purnimantaMonth.english : amantaMonth.english,
    paksha: panchang.tithi.meta.paksha,
    shakaSamvat,
    vikramSamvat,
    samvatsara: {
      index: samvIdx + 1,
      name: SAMVATSARAS[samvIdx],
      cycleRule: "South Indian Chaitra-Shukla 60-year Samvatsara Cycle: (Shaka + 11) mod 60"
    },
    ayana: {
      english: isUttarayana ? "Uttarayana" : "Dakshinayana",
      sanskrit: isUttarayana ? "Uttar\u0101ya\u1E47a" : "Dak\u1E63i\u1E47\u0101yana",
      hindi: isUttarayana ? "\u0909\u0924\u094D\u0924\u0930\u093E\u092F\u0923" : "\u0926\u0915\u094D\u0937\u093F\u0923\u093E\u092F\u0928",
      rule: "Sidereal Sankranti Ayana: Makara to Mithuna = Uttarayana; Karka to Dhanu = Dakshinayana"
    },
    ritu,
    solarMonth: {
      rashi: panchang.sunRashi,
      name: `${panchang.sunRashi.sanskrit} Masa`,
      previousSankranti: prevSankranti,
      nextSankranti
    },
    nextPurnima,
    nextAmavasya,
    vratObservancesToday: vrats,
    festivalsToday: festivals
  };
}

// src/engine/panchang/specialYogas.ts
var TARA_NAMES = [
  { name: "Janma", sanskrit: "Janma T\u0101r\u0101", good: false, meaning: "Physical strain / caution advised (1st)" },
  { name: "Sampat", sanskrit: "Sampat T\u0101r\u0101", good: true, meaning: "Wealth, prosperity, auspicious growth (2nd)" },
  { name: "Vipat", sanskrit: "Vipat T\u0101r\u0101", good: false, meaning: "Obstacles and friction (3rd)" },
  { name: "Kshema", sanskrit: "K\u1E63ema T\u0101r\u0101", good: true, meaning: "Well-being, security, peace (4th)" },
  { name: "Pratyak", sanskrit: "Pratyak T\u0101r\u0101", good: false, meaning: "Resistance or delay (5th)" },
  { name: "Sadhaka", sanskrit: "S\u0101dhaka T\u0101r\u0101", good: true, meaning: "Accomplishment and fruition (6th)" },
  { name: "Vadha", sanskrit: "Vadha T\u0101r\u0101", good: false, meaning: "Severe hindrance, avoid major starts (7th)" },
  { name: "Mitra", sanskrit: "Mitra T\u0101r\u0101", good: true, meaning: "Friendly support and harmony (8th)" },
  { name: "Ati-Mitra", sanskrit: "Ati-Mitra T\u0101r\u0101", good: true, meaning: "Highest cordiality and success (9th)" }
];
function computeTaraBala(janmaNakshatraNum, currentNakshatraNum) {
  const jIdx = Math.max(1, Math.min(27, janmaNakshatraNum));
  const cIdx = Math.max(1, Math.min(27, currentNakshatraNum));
  const diff = (cIdx - jIdx + 27) % 27 + 1;
  const taraIdx0 = (diff - 1) % 9;
  const t = TARA_NAMES[taraIdx0];
  return {
    janmaNakshatra: NAKSHATRAS[jIdx - 1].english,
    currentNakshatra: NAKSHATRAS[cIdx - 1].english,
    taraIndex: taraIdx0 + 1,
    taraName: t.name,
    sanskritName: t.sanskrit,
    isAuspicious: t.good,
    interpretation: t.meaning,
    rule: "Navatara Chakra: ((Transit Nakshatra - Janma Nakshatra + 27) mod 27 + 1) mod 9; Auspicious on 2, 4, 6, 8, 9."
  };
}
function computeChandraBala(janmaRashiNum, moonRashiNum) {
  const j = Math.max(1, Math.min(12, janmaRashiNum));
  const m = Math.max(1, Math.min(12, moonRashiNum));
  const house = (m - j + 12) % 12 + 1;
  const isGood = [1, 3, 6, 7, 10, 11].includes(house);
  return {
    janmaRashi: RASHIS[j - 1].sanskrit,
    transitRashi: RASHIS[m - 1].sanskrit,
    houseCount: house,
    isAuspicious: isGood,
    interpretation: isGood ? `Chandra in ${house}th house from Janma Rashi \u2014 supportive lunar strength.` : `Chandra in ${house}th house from Janma Rashi (4, 8, 12 etc.) \u2014 moderate/cautious strength.`,
    rule: "Muhurta Chintamani Chandra Bala: Auspicious when transit Moon is in 1, 3, 6, 7, 10, or 11 from Janma Rashi."
  };
}
function computeDishaShula(vaarIndex) {
  const dirMap = ["West", "East", "North", "North", "South", "West", "East"];
  const remedyMap = [
    "Consume Daliya / Ghee before travel",
    "Look in a mirror / take milk before travel",
    "Consume Jaggery (Gud) before travel",
    "Consume Til / Dhania before travel",
    "Consume Curd (Dahi) before travel",
    "Consume Barley (Jau) before travel",
    "Consume Adrak / Urad before travel"
  ];
  const vaarNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return {
    vaar: vaarNames[vaarIndex],
    shulaDirection: dirMap[vaarIndex],
    remedy: remedyMap[vaarIndex],
    rule: "Muhurta Chintamani Disha Shula: Mon/Sat -> East, Thu -> South, Sun/Fri -> West, Tue/Wed -> North."
  };
}
function computePanchak(moonSiderealDeg, vaarIndex) {
  const isActive = moonSiderealDeg >= 300 && moonSiderealDeg < 360;
  const typeByVaar = {
    0: "Roga Panchak (Sunday start)",
    1: "Raj Panchak (Monday start)",
    2: "Agni Panchak (Tuesday start)",
    3: "Shubha / Neutral Panchak (Wednesday)",
    4: "Shubha / Neutral Panchak (Thursday)",
    5: "Chora Panchak (Friday start)",
    6: "Mrityu Panchak (Saturday start)"
  };
  return {
    isActive,
    type: isActive ? typeByVaar[vaarIndex] : null,
    rule: "Moon transiting Kumbha & Meena Rashis (Dhanishta 3rd Pada to Revati, 300\xB0\u2013360\xB0 sidereal)."
  };
}
function computeSpecialYogas(panchang, janmaNakshatraNum = 1, janmaRashiNum = 1) {
  const wd = panchang.vaar.index;
  const nak = panchang.nakshatra.meta.number;
  const tithiNum = panchang.tithi.meta.number;
  const sunNak = Math.floor(
    (panchang.sunRashi.number - 1) * 2.25 + 1
    // fallback; exact sun nakshatra distance below
  );
  void sunNak;
  const sarvarthaMap = {
    0: [1, 8, 12, 13, 19, 21, 26],
    // Sun: Ashwini, Pushya, U.Phalguni, Hasta, Mula, U.Ashadha, U.Bhadrapada
    1: [4, 5, 8, 17, 22],
    // Mon: Rohini, Mrigashira, Pushya, Anuradha, Shravana
    2: [1, 3, 9, 21],
    // Tue: Ashwini, Krittika, Ashlesha, U.Ashadha
    3: [3, 4, 5, 13, 17],
    // Wed: Krittika, Rohini, Mrigashira, Hasta, Anuradha
    4: [1, 7, 8, 17, 27],
    // Thu: Ashwini, Punarvasu, Pushya, Anuradha, Revati
    5: [1, 17, 22, 27],
    // Fri: Ashwini, Anuradha, Shravana, Revati
    6: [4, 15, 22]
    // Sat: Rohini, Swati, Shravana
  };
  const amritMap = {
    0: 13,
    // Sun + Hasta
    1: 5,
    // Mon + Mrigashira
    2: 1,
    // Tue + Ashwini
    3: 17,
    // Wed + Anuradha
    4: 8,
    // Thu + Pushya
    5: 27,
    // Fri + Revati
    6: 4
    // Sat + Rohini
  };
  const pakshaTithi = (tithiNum - 1) % 15 + 1;
  const isBhadraTithi = [2, 7, 12].includes(pakshaTithi);
  const isTripushkaraNak = [3, 7, 12, 16, 21, 25].includes(nak);
  const isDwipushkaraNak = [5, 14, 23].includes(nak);
  const isTripushkaraVaar = [0, 2, 6].includes(wd);
  const yogas = [
    {
      id: "sarvartha_siddhi",
      name: "Sarvartha Siddhi Yoga",
      sanskritName: "Sarv\u0101rtha Siddhi Yoga",
      hindiName: "\u0938\u0930\u094D\u0935\u093E\u0930\u094D\u0925 \u0938\u093F\u0926\u094D\u0927\u093F \u092F\u094B\u0917",
      isActive: sarvarthaMap[wd].includes(nak),
      classification: "Auspicious",
      rule: `Muhurta Chintamani: Active on ${panchang.vaar.english} when Moon occupies qualifying Nakshatra (#${sarvarthaMap[wd].join(", ")}).`
    },
    {
      id: "amrit_siddhi",
      name: "Amrit Siddhi Yoga",
      sanskritName: "Am\u1E5Bta Siddhi Yoga",
      hindiName: "\u0905\u092E\u0943\u0924 \u0938\u093F\u0926\u094D\u0927\u093F \u092F\u094B\u0917",
      isActive: amritMap[wd] === nak,
      classification: "Auspicious",
      rule: `Muhurta Chintamani: Sun+Hasta, Mon+Mrigashira, Tue+Ashwini, Wed+Anuradha, Thu+Pushya, Fri+Revati, Sat+Rohini.`
    },
    {
      id: "guru_pushya",
      name: "Guru Pushya Yoga",
      sanskritName: "Guru Pu\u1E63ya Yoga",
      hindiName: "\u0917\u0941\u0930\u0941 \u092A\u0941\u0937\u094D\u092F \u092F\u094B\u0917",
      isActive: wd === 4 && nak === 8,
      classification: "Auspicious",
      rule: "Thursday (Guruvara) coinciding with Pushya Nakshatra (#8)."
    },
    {
      id: "ravi_pushya",
      name: "Ravi Pushya Yoga",
      sanskritName: "Ravi Pu\u1E63ya Yoga",
      hindiName: "\u0930\u0935\u093F \u092A\u0941\u0937\u094D\u092F \u092F\u094B\u0917",
      isActive: wd === 0 && nak === 8,
      classification: "Auspicious",
      rule: "Sunday (Ravivara) coinciding with Pushya Nakshatra (#8)."
    },
    {
      id: "ravi_yoga",
      name: "Ravi Yoga",
      sanskritName: "Ravi Yoga",
      hindiName: "\u0930\u0935\u093F \u092F\u094B\u0917",
      isActive: false,
      // Evaluated precisely below via solar Nakshatra offset when available
      classification: "Auspicious",
      rule: "Moon Nakshatra is 4th, 6th, 9th, 10th, 13th, or 20th from Sun Nakshatra."
    },
    {
      id: "tripushkara",
      name: "Tripushkara Yoga",
      sanskritName: "Tripu\u1E63kara Yoga",
      hindiName: "\u0924\u094D\u0930\u093F\u092A\u0941\u0937\u094D\u0915\u0930 \u092F\u094B\u0917",
      isActive: isTripushkaraVaar && isBhadraTithi && isTripushkaraNak,
      classification: "Neutral",
      rule: "Sun/Tue/Sat + Bhadra Tithi (2/7/12) + Krittika/Punarvasu/U.Phalguni/Vishakha/U.Ashadha/P.Bhadrapada (triples actions)."
    },
    {
      id: "dwipushkara",
      name: "Dwipushkara Yoga",
      sanskritName: "Dvipu\u1E63kara Yoga",
      hindiName: "\u0926\u094D\u0935\u093F\u092A\u0941\u0937\u094D\u0915\u0930 \u092F\u094B\u0917",
      isActive: isTripushkaraVaar && isBhadraTithi && isDwipushkaraNak,
      classification: "Neutral",
      rule: "Sun/Tue/Sat + Bhadra Tithi (2/7/12) + Mrigashira/Chitra/Dhanishta (doubles actions)."
    }
  ];
  const moonSid = panchang.pada.moonSiderealDeg;
  const approxSunSid = (moonSid - (panchang.tithi.meta.number - 0.5) * 12 + 360) % 360;
  const sunNakNum = Math.floor(approxSunSid / (360 / 27)) % 27 + 1;
  const nakDistFromSun = (nak - sunNakNum + 27) % 27 + 1;
  const raviYogaEntry = yogas.find((y) => y.id === "ravi_yoga");
  if (raviYogaEntry) {
    raviYogaEntry.isActive = [4, 6, 9, 10, 13, 20].includes(nakDistFromSun);
  }
  return {
    taraBala: computeTaraBala(janmaNakshatraNum, nak),
    chandraBala: computeChandraBala(janmaRashiNum, panchang.moonRashi.number),
    dishaShula: computeDishaShula(wd),
    panchak: computePanchak(moonSid, wd),
    yogas
  };
}

// src/engine/time/ghatiPala.ts
function fmtHMS(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor(s % 3600 / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(sec).padStart(2, "0")}s`;
}
function decomposeGhatis(totalGhatis) {
  const clamped = Math.max(0, Math.min(59.999999, totalGhatis));
  const ghati = Math.floor(clamped);
  const remPala = (clamped - ghati) * 60;
  const pala = Math.floor(remPala);
  const remVipala = (remPala - pala) * 60;
  const vipala = Math.floor(remVipala);
  return { ghati, pala, vipala };
}
function timestampToGhatiPala(date, latitudeDeg, longitudeDeg, timeZone, convention = "PROPORTIONAL_DINAMANA") {
  const jdUtc = dateToJD(date);
  const bounds = findVedicSolarDayBounds(jdUtc, latitudeDeg, longitudeDeg, timeZone);
  const dinamanaSeconds = (bounds.sunsetJd - bounds.prevSunriseJd) * 86400;
  const ratrimanaSeconds = (bounds.nextSunriseJd - bounds.sunsetJd) * 86400;
  const ahoratraSeconds = dinamanaSeconds + ratrimanaSeconds;
  const sunriseRelativeSeconds = (jdUtc - bounds.prevSunriseJd) * 86400;
  const sunsetRelativeSeconds = (jdUtc - bounds.sunsetJd) * 86400;
  let elapsedGhatisDecimal;
  let remainingGhatisDecimal;
  let dinamanaGhatis;
  let ratrimanaGhatis;
  let muhurtaIndex;
  let praharaIndex;
  if (convention === "FIXED_TRADITIONAL") {
    elapsedGhatisDecimal = sunriseRelativeSeconds / 1440;
    const totalAhoratraGhatis = ahoratraSeconds / 1440;
    remainingGhatisDecimal = Math.max(0, totalAhoratraGhatis - elapsedGhatisDecimal);
    dinamanaGhatis = dinamanaSeconds / 1440;
    ratrimanaGhatis = ratrimanaSeconds / 1440;
    muhurtaIndex = Math.min(30, Math.floor(elapsedGhatisDecimal / 2) + 1);
    praharaIndex = bounds.isDaytime ? Math.min(4, Math.floor(sunriseRelativeSeconds / (dinamanaSeconds / 4)) + 1) : Math.min(4, Math.floor(sunsetRelativeSeconds / (ratrimanaSeconds / 4)) + 1);
  } else {
    dinamanaGhatis = 30;
    ratrimanaGhatis = 30;
    if (bounds.isDaytime) {
      const fracDay = Math.max(0, Math.min(1, sunriseRelativeSeconds / dinamanaSeconds));
      elapsedGhatisDecimal = fracDay * 30;
      remainingGhatisDecimal = 60 - elapsedGhatisDecimal;
      muhurtaIndex = Math.min(15, Math.floor(fracDay * 15) + 1);
      praharaIndex = Math.min(4, Math.floor(fracDay * 4) + 1);
    } else {
      const fracNight = Math.max(0, Math.min(1, sunsetRelativeSeconds / ratrimanaSeconds));
      elapsedGhatisDecimal = 30 + fracNight * 30;
      remainingGhatisDecimal = 60 - elapsedGhatisDecimal;
      muhurtaIndex = Math.min(30, 15 + Math.floor(fracNight * 15) + 1);
      praharaIndex = Math.min(4, Math.floor(fracNight * 4) + 1);
    }
  }
  const elapsed = decomposeGhatis(elapsedGhatisDecimal);
  const rem = decomposeGhatis(remainingGhatisDecimal);
  const sunriseD = jdToDate(bounds.prevSunriseJd);
  const sunsetD = jdToDate(bounds.sunsetJd);
  const nextSunriseD = jdToDate(bounds.nextSunriseJd);
  const praharaNamesDay = ["1st Prahara (Pratah)", "2nd Prahara (Sangava)", "3rd Prahara (Madhyahna)", "4th Prahara (Aparahna)"];
  const praharaNamesNight = ["1st Night Prahara (Sayahna)", "2nd Night Prahara (Pradosha/Nishita)", "3rd Night Prahara (Nishitha)", "4th Night Prahara (Brahma/Usha)"];
  return {
    convention,
    conventionDescription: convention === "FIXED_TRADITIONAL" ? "Fixed Traditional Units (1 Ghati = 24m, 1 Pala = 24s, 1 Vipala = 0.4s from local Sunrise)" : "Proportional Dinamana/Ratrimana (Daytime = 30 Ghatis, Nighttime = 30 Ghatis scaled to local Sunrise/Sunset)",
    isDaytime: bounds.isDaytime,
    classification: bounds.isDaytime ? "Day (Divasa)" : "Night (Ratri)",
    currentGhati: Math.min(60, elapsed.ghati + 1),
    currentPala: Math.min(60, elapsed.pala + 1),
    currentVipala: Math.min(60, elapsed.vipala + 1),
    elapsedGhati: elapsed.ghati,
    elapsedPala: elapsed.pala,
    elapsedVipala: elapsed.vipala,
    totalElapsedGhatisDecimal: elapsedGhatisDecimal,
    remainingGhati: rem.ghati,
    remainingPala: rem.pala,
    remainingGhatisDecimal,
    formattedGhatiPala: `${String(elapsed.ghati).padStart(2, "0")} Gh ${String(elapsed.pala).padStart(2, "0")} Pa ${String(elapsed.vipala).padStart(2, "0")} Vi`,
    muhurtaIndex,
    praharaIndex,
    praharaLabel: bounds.isDaytime ? praharaNamesDay[praharaIndex - 1] : praharaNamesNight[praharaIndex - 1],
    dinamanaSeconds,
    ratrimanaSeconds,
    dinamanaGhatis,
    ratrimanaGhatis,
    dinamanaFormatted: fmtHMS(dinamanaSeconds),
    ratrimanaFormatted: fmtHMS(ratrimanaSeconds),
    sunriseRelativeSeconds,
    sunsetRelativeSeconds,
    localClockTime: formatInTimezone(date, timeZone, true),
    utcTime: date.toISOString(),
    sunriseLocalTime: formatInTimezone(sunriseD, timeZone, true),
    sunsetLocalTime: formatInTimezone(sunsetD, timeZone, true),
    nextSunriseLocalTime: formatInTimezone(nextSunriseD, timeZone, true)
  };
}
function ghatiPalaToTimestamp(dateStr, ghati, pala, vipala, latitudeDeg, longitudeDeg, timeZone, convention = "PROPORTIONAL_DINAMANA") {
  const totalGhatis = ghati + pala / 60 + vipala / 3600;
  const sunToday = computeSunDayEvents(dateStr, latitudeDeg, longitudeDeg, timeZone);
  let targetJd;
  if (sunToday.sunrise.jdUtc !== null) {
    const midJd = sunToday.sunrise.jdUtc + 0.01;
    const bounds = findVedicSolarDayBounds(midJd, latitudeDeg, longitudeDeg, timeZone);
    if (convention === "FIXED_TRADITIONAL") {
      targetJd = bounds.prevSunriseJd + totalGhatis * 1440 / 86400;
    } else {
      const dinaDays = bounds.sunsetJd - bounds.prevSunriseJd;
      const ratriDays = bounds.nextSunriseJd - bounds.sunsetJd;
      if (totalGhatis <= 30) {
        targetJd = bounds.prevSunriseJd + totalGhatis / 30 * dinaDays;
      } else {
        targetJd = bounds.sunsetJd + (totalGhatis - 30) / 30 * ratriDays;
      }
    }
  } else {
    const midnight = getLocalMidnightUtc(dateStr, timeZone);
    targetJd = dateToJD(midnight) + totalGhatis * 1440 / 86400;
  }
  const targetDate = jdToDate(targetJd);
  return {
    utcIso: targetDate.toISOString(),
    localFormatted: formatInTimezone(targetDate, timeZone, true),
    totalGhatisDecimal: totalGhatis,
    reading: timestampToGhatiPala(targetDate, latitudeDeg, longitudeDeg, timeZone, convention)
  };
}

// src/engine/vedic/graha.ts
var GRAHA_NAMES = {
  surya: { english: "Sun", sanskrit: "S\u016Brya", hindi: "\u0938\u0942\u0930\u094D\u092F" },
  chandra: { english: "Moon", sanskrit: "Candra", hindi: "\u091A\u0928\u094D\u0926\u094D\u0930" },
  mangal: { english: "Mars", sanskrit: "Ma\u1E45gala", hindi: "\u092E\u0902\u0917\u0932" },
  budha: { english: "Mercury", sanskrit: "Budha", hindi: "\u092C\u0941\u0927" },
  guru: { english: "Jupiter", sanskrit: "Guru", hindi: "\u0917\u0941\u0930\u0941" },
  shukra: { english: "Venus", sanskrit: "\u015Aukra", hindi: "\u0936\u0941\u0915\u094D\u0930" },
  shani: { english: "Saturn", sanskrit: "\u015Aani", hindi: "\u0936\u0928\u093F" },
  rahu: { english: "Rahu (North Node)", sanskrit: "R\u0101hu", hindi: "\u0930\u093E\u0939\u0941" },
  ketu: { english: "Ketu (South Node)", sanskrit: "Ketu", hindi: "\u0915\u0947\u0924\u0941" }
};
var COMBUSTION_ORBS = {
  mars: { directOrb: 17, retrogradeOrb: 17 },
  mercury: { directOrb: 14, retrogradeOrb: 12 },
  jupiter: { directOrb: 11, retrogradeOrb: 11 },
  venus: { directOrb: 10, retrogradeOrb: 8 },
  saturn: { directOrb: 15, retrogradeOrb: 15 }
};
function siderealPositionForKey(key, jdTt, ayanamshaId, nodeMode) {
  if (key === "surya") {
    return tropicalToSidereal(computeSolarApparentLongitude(jdTt), jdTt, ayanamshaId);
  }
  if (key === "chandra") {
    return tropicalToSidereal(computeLunarPosition(jdTt).apparentLongitudeDeg, jdTt, ayanamshaId);
  }
  if (key === "rahu" || key === "ketu") {
    const m = computeLunarPosition(jdTt);
    const node = nodeMode === "TRUE_NODE" ? m.trueAscendingNodeDeg : m.meanAscendingNodeDeg;
    const trop = key === "rahu" ? node : normalizeDeg(node + 180);
    return tropicalToSidereal(trop, jdTt, ayanamshaId);
  }
  const planetKeyMap = {
    mangal: "mars",
    budha: "mercury",
    guru: "jupiter",
    shukra: "venus",
    shani: "saturn"
  };
  return tropicalToSidereal(
    computePlanetLongitude(planetKeyMap[key], jdTt),
    jdTt,
    ayanamshaId
  );
}
function classifySiderealDegrees(siderealDeg) {
  const lon = normalizeDeg(siderealDeg);
  const rashiIdx = Math.floor(lon / 30) % 12;
  const degInRashi = lon - rashiIdx * 30;
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(lon / nakSpan) % 27;
  const padaSpan = nakSpan / 4;
  const padaIdx = Math.floor((lon - nakIdx * nakSpan) / padaSpan) % 4;
  const nak = NAKSHATRAS[nakIdx];
  return {
    rashi: RASHIS[rashiIdx],
    degreeInRashi: degInRashi,
    nakshatra: nak,
    pada: padaIdx + 1,
    padaSyllable: nak.padas[padaIdx]
  };
}
function computeAllGrahas(date, timeZone, ayanamshaId = "LAHIRI", nodeMode = "TRUE_NODE", includeNextIngress = true) {
  const jdUtc = dateToJD(date);
  const { jdTt } = jdUtcToTt(jdUtc);
  const sun = computeSolarPosition(jdTt);
  const moon = computeLunarPosition(jdTt);
  const planetKeys = [
    { grahaKey: "mangal", pKey: "mars", searchDays: 120 },
    { grahaKey: "budha", pKey: "mercury", searchDays: 60 },
    { grahaKey: "guru", pKey: "jupiter", searchDays: 420 },
    { grahaKey: "shukra", pKey: "venus", searchDays: 60 },
    { grahaKey: "shani", pKey: "saturn", searchDays: 450 }
  ];
  const computeIngress = (key, currentLon, isRetro, spanDeg, maxDays) => {
    if (!includeNextIngress) return null;
    const stepIdx = Math.floor(currentLon / spanDeg);
    const targetDeg = isRetro ? normalizeDeg(stepIdx * spanDeg) : normalizeDeg((stepIdx + 1) * spanDeg);
    const stepDays = key === "chandra" ? 0.1 : key === "surya" || key === "budha" || key === "shukra" ? 0.5 : 2;
    const crossJdTt = findNextAngleCrossing(
      (t) => siderealPositionForKey(key, t, ayanamshaId, nodeMode),
      targetDeg,
      jdTt,
      maxDays,
      stepDays,
      1e-5
    );
    if (crossJdTt === null) return null;
    const crossJdUtc = crossJdTt - (jdTt - jdUtc);
    const d = jdToDate(crossJdUtc);
    const nextLon = normalizeDeg(targetDeg + (isRetro ? -0.05 : 0.05));
    const cls = classifySiderealDegrees(nextLon);
    return {
      rashi: cls.rashi,
      nakshatra: cls.nakshatra,
      utcIso: d.toISOString(),
      localFormatted: formatInTimezone(d, timeZone, true)
    };
  };
  const buildEntry = (key, tropLon, latDeg, speed, isRetro, isStat, precision, maxSearchDays, combOrb, solarDist) => {
    const sidLon = tropicalToSidereal(tropLon, jdTt, ayanamshaId);
    const cls = classifySiderealDegrees(sidLon);
    const motionState = isStat ? "Stationary" : isRetro ? "Retrograde" : "Direct";
    const isCombust = combOrb !== null && solarDist !== null ? solarDist <= combOrb : false;
    const rashiIng = computeIngress(key, sidLon, isRetro, 30, maxSearchDays);
    const nakIng = computeIngress(key, sidLon, isRetro, 360 / 27, Math.min(maxSearchDays, 180));
    return {
      key,
      ...GRAHA_NAMES[key],
      tropicalLongitudeDeg: tropLon,
      siderealLongitudeDeg: sidLon,
      siderealDms: degToDMS(sidLon, true).formatted,
      latitudeDeg: latDeg,
      rashi: cls.rashi,
      degreeInRashi: cls.degreeInRashi,
      degreeInRashiDms: degToDMS(cls.degreeInRashi, true).formatted,
      nakshatra: cls.nakshatra,
      pada: cls.pada,
      padaSyllable: cls.padaSyllable,
      speedDegPerDay: speed,
      motionState,
      isCombust,
      combustionOrbDeg: combOrb,
      solarAngularDistanceDeg: solarDist,
      heliacalVisibility: combOrb === null ? "Luminaries / Node" : isCombust ? "Combust / Invisible (Asta)" : "Visible (Drishya)",
      nextRashiIngress: rashiIng ? { rashi: rashiIng.rashi, utcIso: rashiIng.utcIso, localFormatted: rashiIng.localFormatted } : null,
      nextNakshatraIngress: nakIng ? { nakshatra: nakIng.nakshatra, utcIso: nakIng.utcIso, localFormatted: nakIng.localFormatted } : null,
      modelPrecision: precision
    };
  };
  const grahas = [];
  grahas.push(
    buildEntry(
      "surya",
      sun.apparentLongitudeDeg,
      sun.latitudeDeg,
      sun.speedDegPerDay,
      false,
      false,
      sun.modelPrecision,
      40,
      null,
      0
    )
  );
  const moonSolarSep = angularSeparationDeg(
    moon.apparentLongitudeDeg,
    moon.latitudeDeg,
    sun.apparentLongitudeDeg,
    sun.latitudeDeg
  );
  grahas.push(
    buildEntry(
      "chandra",
      moon.apparentLongitudeDeg,
      moon.latitudeDeg,
      moon.speedDegPerDay,
      false,
      false,
      moon.modelPrecision,
      4,
      null,
      moonSolarSep
    )
  );
  const taraPlanets = [];
  for (const item of planetKeys) {
    const pos = computePlanetPosition(item.pKey, jdTt);
    const sep = angularSeparationDeg(
      pos.apparentLongitudeDeg,
      pos.latitudeDeg,
      sun.apparentLongitudeDeg,
      sun.latitudeDeg
    );
    const orbs = COMBUSTION_ORBS[item.pKey];
    const orb = pos.isRetrograde ? orbs.retrogradeOrb : orbs.directOrb;
    const state = buildEntry(
      item.grahaKey,
      pos.apparentLongitudeDeg,
      pos.latitudeDeg,
      pos.speedDegPerDay,
      pos.isRetrograde,
      pos.isStationary,
      pos.modelPrecision,
      item.searchDays,
      orb,
      sep
    );
    grahas.push(state);
    taraPlanets.push({ state });
  }
  const rahuTrop = nodeMode === "TRUE_NODE" ? moon.trueAscendingNodeDeg : moon.meanAscendingNodeDeg;
  const ketuTrop = normalizeDeg(rahuTrop + 180);
  const h = 1 / 24;
  const mPlus = computeLunarPosition(jdTt + h);
  const mMinus = computeLunarPosition(jdTt - h);
  const nPlus = nodeMode === "TRUE_NODE" ? mPlus.trueAscendingNodeDeg : mPlus.meanAscendingNodeDeg;
  const nMinus = nodeMode === "TRUE_NODE" ? mMinus.trueAscendingNodeDeg : mMinus.meanAscendingNodeDeg;
  let dNode = nPlus - nMinus;
  if (dNode > 180) dNode -= 360;
  if (dNode < -180) dNode += 360;
  const nodeSpeed = dNode / (2 * h);
  grahas.push(
    buildEntry(
      "rahu",
      rahuTrop,
      0,
      nodeSpeed,
      nodeSpeed < 0,
      Math.abs(nodeSpeed) < 5e-3,
      `${nodeMode === "TRUE_NODE" ? "True" : "Mean"} Lunar Ascending Node (ELP-2000/82)`,
      200,
      null,
      null
    )
  );
  grahas.push(
    buildEntry(
      "ketu",
      ketuTrop,
      0,
      nodeSpeed,
      nodeSpeed < 0,
      Math.abs(nodeSpeed) < 5e-3,
      `${nodeMode === "TRUE_NODE" ? "True" : "Mean"} Lunar Descending Node (ELP-2000/82)`,
      200,
      null,
      null
    )
  );
  const planetaryWars = [];
  for (let i = 0; i < taraPlanets.length; i++) {
    for (let j = i + 1; j < taraPlanets.length; j++) {
      const a = taraPlanets[i].state;
      const b = taraPlanets[j].state;
      let dLon = Math.abs(a.siderealLongitudeDeg - b.siderealLongitudeDeg);
      if (dLon > 180) dLon = 360 - dLon;
      if (dLon <= 1) {
        const winner = a.latitudeDeg >= b.latitudeDeg ? a.english : b.english;
        planetaryWars.push({
          planetA: a.english,
          planetB: b.english,
          separationDeg: dLon,
          winner,
          rule: "Surya Siddhanta Ch. 7 (Graha Yuddha): Tara Grahas within 1\xB0; northernmost ecliptic latitude wins."
        });
      }
    }
  }
  return {
    grahas,
    planetaryWars,
    combustionRule: "Surya Siddhanta / BPHS Maudhya (Asta) Orbs: Mars 17\xB0, Mercury 14\xB0(D)/12\xB0(R), Jupiter 11\xB0, Venus 10\xB0(D)/8\xB0(R), Saturn 15\xB0"
  };
}

// src/engine/vedic/lagna.ts
function computeTropicalAscendantDeg(jdUtc, latitudeDeg, longitudeDeg) {
  const { jdTt } = jdUtcToTt(jdUtc);
  const rot = computeEarthRotation(jdUtc, jdTt);
  const theta = localSiderealTimeDeg(jdUtc, jdTt, longitudeDeg) * DEG_TO_RAD;
  const eps = rot.trueObliquityDeg * DEG_TO_RAD;
  const safeLat = Math.max(-89.5, Math.min(89.5, latitudeDeg));
  const phi = safeLat * DEG_TO_RAD;
  const y = Math.cos(theta);
  const x = -(Math.sin(theta) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
  return normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);
}
function computeSiderealAscendantDeg(jdUtc, latitudeDeg, longitudeDeg, ayanamshaId = "LAHIRI") {
  const trop = computeTropicalAscendantDeg(jdUtc, latitudeDeg, longitudeDeg);
  const { jdTt } = jdUtcToTt(jdUtc);
  return tropicalToSidereal(trop, jdTt, ayanamshaId);
}
function computeLagnaAt(date, latitudeDeg, longitudeDeg, timeZone, ayanamshaId = "LAHIRI") {
  const jdUtc = dateToJD(date);
  const tropAsc = computeTropicalAscendantDeg(jdUtc, latitudeDeg, longitudeDeg);
  const { jdTt } = jdUtcToTt(jdUtc);
  const sidAsc = tropicalToSidereal(tropAsc, jdTt, ayanamshaId);
  const rashiIdx = Math.floor(sidAsc / 30) % 12;
  const degInRashi = sidAsc - rashiIdx * 30;
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(sidAsc / nakSpan) % 27;
  const padaIdx = Math.floor((sidAsc - nakIdx * nakSpan) / (nakSpan / 4)) % 4;
  const lagnaFn = (jd) => computeSiderealAscendantDeg(jd, latitudeDeg, longitudeDeg, ayanamshaId);
  const startBoundaryDeg = rashiIdx * 30;
  const endBoundaryDeg = (rashiIdx + 1) % 12 * 30;
  const startJd = findPrevAngleCrossing(lagnaFn, startBoundaryDeg, jdUtc, 0.35, 0.01, 1e-7) ?? jdUtc - 1 / 12;
  const endJd = findNextAngleCrossing(lagnaFn, endBoundaryDeg, jdUtc, 0.35, 0.01, 1e-7) ?? jdUtc + 1 / 12;
  const startDate = jdToDate(startJd);
  const endDate = jdToDate(endJd);
  const durationSeconds = Math.max(1, (endJd - startJd) * 86400);
  const elapsedSeconds = Math.max(0, (jdUtc - startJd) * 86400);
  const remainingSeconds = Math.max(0, (endJd - jdUtc) * 86400);
  return {
    tropicalAscendantDeg: tropAsc,
    siderealAscendantDeg: sidAsc,
    siderealAscendantDms: degToDMS(sidAsc, true).formatted,
    currentRashi: RASHIS[rashiIdx],
    degreeInRashi: degInRashi,
    degreeInRashiDms: degToDMS(degInRashi, true).formatted,
    nakshatra: NAKSHATRAS[nakIdx],
    pada: padaIdx + 1,
    padaSyllable: NAKSHATRAS[nakIdx].padas[padaIdx],
    previousRashi: RASHIS[(rashiIdx + 11) % 12],
    nextRashi: RASHIS[(rashiIdx + 1) % 12],
    startUtcIso: startDate.toISOString(),
    startLocalFormatted: formatInTimezone(startDate, timeZone, true),
    endUtcIso: endDate.toISOString(),
    endLocalFormatted: formatInTimezone(endDate, timeZone, true),
    durationSeconds,
    elapsedSeconds,
    remainingSeconds,
    completionPercent: Math.min(100, Math.max(0, elapsedSeconds / durationSeconds * 100))
  };
}
function computeDailyLagnaIntervals(dateStr, latitudeDeg, longitudeDeg, timeZone, ayanamshaId = "LAHIRI", referenceDate) {
  const midnight = getLocalMidnightUtc(dateStr, timeZone);
  const startJd = dateToJD(midnight);
  const endJd = startJd + 1;
  const lagnaFn = (jd) => computeSiderealAscendantDeg(jd, latitudeDeg, longitudeDeg, ayanamshaId);
  const crossings = findAllGridCrossings(lagnaFn, 30, 12, startJd, endJd, 1 / 72);
  const refJd = referenceDate ? dateToJD(referenceDate) : null;
  const intervals = [];
  let cursorJd = startJd;
  const pushSeg = (sJd, eJd, rashiIdx) => {
    const sD = jdToDate(sJd);
    const eD = jdToDate(eJd);
    const dur = Math.max(0, (eJd - sJd) * 86400);
    const mins = Math.round(dur / 60);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    intervals.push({
      rashi: RASHIS[(rashiIdx % 12 + 12) % 12],
      startUtcIso: sD.toISOString(),
      startLocalFormatted: formatInTimezone(sD, timeZone, true),
      endUtcIso: eD.toISOString(),
      endLocalFormatted: formatInTimezone(eD, timeZone, true),
      durationSeconds: dur,
      durationFormatted: `${h}h ${String(m).padStart(2, "0")}m`,
      isActiveAtReference: refJd !== null ? refJd >= sJd && refJd < eJd : void 0
    });
  };
  for (const c of crossings) {
    if (c.jd > cursorJd) {
      pushSeg(cursorJd, c.jd, c.fromIndex);
      cursorJd = c.jd;
    }
  }
  if (cursorJd < endJd) {
    const midLon = lagnaFn(0.5 * (cursorJd + endJd));
    pushSeg(cursorJd, endJd, Math.floor(midLon / 30) % 12);
  }
  return intervals;
}

// src/engine/vedicEngine.ts
function fmtRem(sec) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor(s % 3600 / 60);
  const r = s % 60;
  return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(r).padStart(2, "0")}s`;
}
function getMomentStatus(opts) {
  const now = opts.date ?? /* @__PURE__ */ new Date();
  const profileId = opts.traditionProfileId ?? "DRIK_NORTH_PURNIMANTA";
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamshaId = opts.ayanamshaId ?? profile.ayanamshaDefault;
  const ghatiConvention = opts.ghatiConvention ?? "PROPORTIONAL_DINAMANA";
  const nodeMode = opts.nodeMode ?? "TRUE_NODE";
  const localDateStr = getLocalDateString(now, opts.timeZone);
  const timeScales = buildTimeScaleSnapshot(now, opts.timeZone);
  const jdUtc = timeScales.jdUtc;
  const jdTt = timeScales.jdTt;
  const earthRot = computeEarthRotation(jdUtc, jdTt);
  const lstDeg = localSiderealTimeDeg(jdUtc, jdTt, opts.longitudeDeg);
  const ayanamsha = computeAyanamsha(jdTt, ayanamshaId);
  const sunRaw = computeSolarPosition(jdTt);
  const moonRaw = computeLunarPosition(jdTt);
  const sunEq = eclipticToEquatorial(
    sunRaw.apparentLongitudeDeg,
    sunRaw.latitudeDeg,
    earthRot.trueObliquityDeg
  );
  const sunHz = equatorialToHorizontal(
    sunEq.raDeg,
    sunEq.decDeg,
    lstDeg,
    opts.latitudeDeg
  );
  const moonEq = eclipticToEquatorial(
    moonRaw.apparentLongitudeDeg,
    moonRaw.latitudeDeg,
    earthRot.trueObliquityDeg
  );
  const moonHz = equatorialToHorizontal(
    moonEq.raDeg,
    moonEq.decDeg,
    lstDeg,
    opts.latitudeDeg
  );
  const panchang = computePanchangAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId
  );
  const ghatiPala = timestampToGhatiPala(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const lagna = computeLagnaAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId
  );
  const choghadiya = computeChoghadiyaAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const muhurta = computeMuhurtasAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    profileId,
    ayanamshaId
  );
  const grahaData = computeAllGrahas(now, opts.timeZone, ayanamshaId, nodeMode, true);
  const sunDay = computeSunDayEvents(
    localDateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const moonDay = computeMoonDayEvents(
    localDateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const calendar = computeCalendarAt(
    now,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId,
    profile.lunarMonthSystem
  );
  const specialYogas = computeSpecialYogas(
    panchang,
    opts.janmaNakshatraNum ?? 1,
    opts.janmaRashiNum ?? 1
  );
  const rahuKaal = muhurta.inauspicious.find((m) => m.id === "rahu_kaal") ?? null;
  const yamaganda = muhurta.inauspicious.find((m) => m.id === "yamaganda") ?? null;
  const gulika = muhurta.inauspicious.find((m) => m.id === "gulika_day") ?? null;
  const nextTransitions = [
    {
      category: "Pada",
      endingName: `${panchang.pada.nakshatra.english} Pada ${panchang.pada.padaNumber}`,
      startingName: `Global Pada ${panchang.pada.nextGlobalPada}`,
      transitionUtcIso: panchang.pada.endUtcIso,
      transitionLocalFormatted: panchang.pada.endLocalFormatted,
      remainingSeconds: panchang.pada.remainingSeconds,
      remainingFormatted: fmtRem(panchang.pada.remainingSeconds)
    },
    {
      category: "Lagna",
      endingName: `${lagna.currentRashi.sanskrit} (${lagna.currentRashi.english})`,
      startingName: `${lagna.nextRashi.sanskrit} (${lagna.nextRashi.english})`,
      transitionUtcIso: lagna.endUtcIso,
      transitionLocalFormatted: lagna.endLocalFormatted,
      remainingSeconds: lagna.remainingSeconds,
      remainingFormatted: fmtRem(lagna.remainingSeconds)
    },
    {
      category: "Choghadiya",
      endingName: `${choghadiya.current.meta.name} (${choghadiya.current.period})`,
      startingName: `${choghadiya.next.meta.name} (${choghadiya.next.period})`,
      transitionUtcIso: choghadiya.current.endUtcIso,
      transitionLocalFormatted: choghadiya.current.endLocalFormatted,
      remainingSeconds: choghadiya.current.remainingSeconds ?? 0,
      remainingFormatted: fmtRem(choghadiya.current.remainingSeconds ?? 0)
    },
    {
      category: "Karana",
      endingName: panchang.karana.meta.english,
      startingName: panchang.karana.next.english,
      transitionUtcIso: panchang.karana.endUtcIso,
      transitionLocalFormatted: panchang.karana.endLocalFormatted,
      remainingSeconds: panchang.karana.remainingSeconds,
      remainingFormatted: fmtRem(panchang.karana.remainingSeconds)
    },
    {
      category: "Tithi",
      endingName: panchang.tithi.meta.english,
      startingName: panchang.tithi.next.english,
      transitionUtcIso: panchang.tithi.endUtcIso,
      transitionLocalFormatted: panchang.tithi.endLocalFormatted,
      remainingSeconds: panchang.tithi.remainingSeconds,
      remainingFormatted: fmtRem(panchang.tithi.remainingSeconds)
    },
    {
      category: "Nakshatra",
      endingName: panchang.nakshatra.meta.english,
      startingName: panchang.nakshatra.next.english,
      transitionUtcIso: panchang.nakshatra.endUtcIso,
      transitionLocalFormatted: panchang.nakshatra.endLocalFormatted,
      remainingSeconds: panchang.nakshatra.remainingSeconds,
      remainingFormatted: fmtRem(panchang.nakshatra.remainingSeconds)
    },
    {
      category: "Nitya Yoga",
      endingName: panchang.yoga.meta.english,
      startingName: panchang.yoga.next.english,
      transitionUtcIso: panchang.yoga.endUtcIso,
      transitionLocalFormatted: panchang.yoga.endLocalFormatted,
      remainingSeconds: panchang.yoga.remainingSeconds,
      remainingFormatted: fmtRem(panchang.yoga.remainingSeconds)
    }
  ];
  nextTransitions.sort((a, b) => a.remainingSeconds - b.remainingSeconds);
  return {
    engine: {
      name: "DG VEDIC ENGINE",
      developer: "DG Developers",
      architecture: "Independent Astronomical & Traditional Rule Engine"
    },
    observer: {
      locationName: opts.locationName ?? "Custom Coordinates",
      latitudeDeg: opts.latitudeDeg,
      longitudeDeg: opts.longitudeDeg,
      timeZone: opts.timeZone
    },
    configuration: {
      ayanamshaId,
      traditionProfileId: profileId,
      ghatiConvention,
      nodeMode
    },
    timeScales: {
      ...timeScales,
      localDate: localDateStr,
      gmstDeg: earthRot.gmstDeg,
      gastDeg: earthRot.gastDeg,
      localSiderealTimeDeg: lstDeg,
      trueObliquityDeg: earthRot.trueObliquityDeg,
      nutationPsiArcsec: earthRot.nutationPsiArcsec,
      nutationEpsArcsec: earthRot.nutationEpsArcsec
    },
    ayanamsha,
    ayanamshaComparison: Object.keys(AYANAMSHA_PROFILES).map(
      (id) => computeAyanamsha(jdTt, id)
    ),
    panchang,
    ghatiPala,
    lagna,
    choghadiya,
    muhurta: {
      ...muhurta,
      rahuKaal,
      yamaganda,
      gulika
    },
    sun: {
      ephemeris: sunRaw,
      horizontal: sunHz,
      dayEvents: sunDay
    },
    moon: {
      ephemeris: moonRaw,
      horizontal: moonHz,
      dayEvents: moonDay
    },
    grahas: grahaData.grahas,
    planetaryWars: grahaData.planetaryWars,
    combustionRule: grahaData.combustionRule,
    calendar,
    specialYogas,
    nextTransitions
  };
}
function getDailyPanchang(dateStr, opts) {
  const profileId = opts.traditionProfileId ?? "DRIK_NORTH_PURNIMANTA";
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamshaId = opts.ayanamshaId ?? profile.ayanamshaDefault;
  const ghatiConvention = opts.ghatiConvention ?? "PROPORTIONAL_DINAMANA";
  const nodeMode = opts.nodeMode ?? "TRUE_NODE";
  const sunEvents = computeSunDayEvents(
    dateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const moonEvents = computeMoonDayEvents(
    dateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const refDate = sunEvents.sunrise.utcIso ? new Date(sunEvents.sunrise.utcIso) : localDateTimeToUtcDate(dateStr, "12:00:00", opts.timeZone);
  const atSunriseSnapshot = computePanchangAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId
  );
  const transitions = computeDailyPanchangTransitions(
    dateStr,
    opts.timeZone,
    ayanamshaId
  );
  const lagnaIntervals = computeDailyLagnaIntervals(
    dateStr,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId
  );
  const choghadiya = computeChoghadiyaAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone
  );
  const muhurtas = computeMuhurtasAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    profileId,
    ayanamshaId
  );
  const ghatiPalaAtNoon = timestampToGhatiPala(
    localDateTimeToUtcDate(dateStr, "12:00:00", opts.timeZone),
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ghatiConvention
  );
  const grahaData = computeAllGrahas(refDate, opts.timeZone, ayanamshaId, nodeMode, true);
  const calendar = computeCalendarAt(
    refDate,
    opts.latitudeDeg,
    opts.longitudeDeg,
    opts.timeZone,
    ayanamshaId,
    profile.lunarMonthSystem
  );
  const specialYogas = computeSpecialYogas(
    atSunriseSnapshot,
    opts.janmaNakshatraNum ?? 1,
    opts.janmaRashiNum ?? 1
  );
  const planetRiseSets = {
    mangal: computePlanetDayRiseSet("mars", dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
    budha: computePlanetDayRiseSet("mercury", dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
    guru: computePlanetDayRiseSet("jupiter", dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
    shukra: computePlanetDayRiseSet("venus", dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone),
    shani: computePlanetDayRiseSet("saturn", dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone)
  };
  return {
    date: dateStr,
    observer: {
      locationName: opts.locationName ?? "Custom Coordinates",
      latitudeDeg: opts.latitudeDeg,
      longitudeDeg: opts.longitudeDeg,
      timeZone: opts.timeZone
    },
    ayanamsha: computeAyanamsha(jdUtcToTt(dateToJD(refDate)).jdTt, ayanamshaId),
    profile,
    atSunriseSnapshot,
    transitions,
    sunEvents,
    moonEvents,
    planetRiseSets,
    lagnaIntervals,
    choghadiya,
    muhurtas,
    ghatiPalaAtNoon,
    grahas: grahaData.grahas,
    planetaryWars: grahaData.planetaryWars,
    calendar,
    specialYogas
  };
}
function getMonthlyPanchang(year, month, opts, includeFullHourlyDetails = true) {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const profileId = opts.traditionProfileId ?? "DRIK_NORTH_PURNIMANTA";
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamshaId = opts.ayanamshaId ?? profile.ayanamshaDefault;
  const nodeMode = opts.nodeMode ?? "TRUE_NODE";
  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const sunEvents = computeSunDayEvents(
      dateStr,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone
    );
    const moonEvents = computeMoonDayEvents(
      dateStr,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone
    );
    const refDate = sunEvents.sunrise.utcIso ? new Date(sunEvents.sunrise.utcIso) : localDateTimeToUtcDate(dateStr, "12:00:00", opts.timeZone);
    const sunrisePanchang = computePanchangAt(
      refDate,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone,
      ayanamshaId
    );
    const transitions = computeDailyPanchangTransitions(
      dateStr,
      opts.timeZone,
      ayanamshaId
    );
    const muhurtas = computeMuhurtasAt(
      refDate,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone,
      profileId,
      ayanamshaId
    );
    const calendar = computeCalendarAt(
      refDate,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone,
      ayanamshaId,
      profile.lunarMonthSystem
    );
    days.push({
      date: dateStr,
      vaar: sunrisePanchang.vaar,
      sunrise: sunEvents.sunrise.localFormatted,
      sunset: sunEvents.sunset.localFormatted,
      moonrise: moonEvents.moonrise.localFormatted,
      moonset: moonEvents.moonset.localFormatted,
      dayLength: sunEvents.dayLengthFormatted,
      atSunrise: {
        tithi: sunrisePanchang.tithi.meta,
        nakshatra: sunrisePanchang.nakshatra.meta,
        pada: sunrisePanchang.pada.padaNumber,
        yoga: sunrisePanchang.yoga.meta,
        karana: sunrisePanchang.karana.meta,
        sunRashi: sunrisePanchang.sunRashi,
        moonRashi: sunrisePanchang.moonRashi
      },
      transitions: {
        tithis: transitions.tithis,
        nakshatras: transitions.nakshatras,
        padas: includeFullHourlyDetails ? transitions.padas : void 0,
        yogas: transitions.yogas,
        karanas: transitions.karanas
      },
      lagnaIntervals: includeFullHourlyDetails ? computeDailyLagnaIntervals(
        dateStr,
        opts.latitudeDeg,
        opts.longitudeDeg,
        opts.timeZone,
        ayanamshaId
      ) : void 0,
      choghadiya: includeFullHourlyDetails ? computeChoghadiyaAt(refDate, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone) : void 0,
      muhurtas: {
        rahuKaal: muhurtas.inauspicious.find((m) => m.id === "rahu_kaal"),
        yamaganda: muhurtas.inauspicious.find((m) => m.id === "yamaganda"),
        gulika: muhurtas.inauspicious.find((m) => m.id === "gulika_day"),
        abhijit: muhurtas.auspicious.find((m) => m.id === "abhijit"),
        brahma: muhurtas.auspicious.find((m) => m.id === "brahma")
      },
      ghatiPala: {
        dinamanaGhatis: 30,
        dinamanaFormatted: sunEvents.dayLengthFormatted,
        nightFormatted: sunEvents.nightLengthFormatted
      },
      grahaRashis: computeAllGrahas(refDate, opts.timeZone, ayanamshaId, nodeMode, false).grahas.map(
        (g) => ({
          key: g.key,
          english: g.english,
          rashi: g.rashi.sanskrit,
          degreeInRashi: Number(g.degreeInRashi.toFixed(2)),
          motionState: g.motionState
        })
      ),
      calendar: {
        amantaMonth: calendar.amantaMonth.english,
        purnimantaMonth: calendar.purnimantaMonth.english,
        paksha: calendar.paksha,
        vrats: calendar.vratObservancesToday,
        festivals: calendar.festivalsToday
      }
    });
  }
  return {
    year,
    month,
    daysInMonth,
    observer: {
      locationName: opts.locationName ?? "Custom Coordinates",
      latitudeDeg: opts.latitudeDeg,
      longitudeDeg: opts.longitudeDeg,
      timeZone: opts.timeZone
    },
    ayanamshaId,
    profile,
    days
  };
}
function getYearlyPanchang(year, opts) {
  const profileId = opts.traditionProfileId ?? "DRIK_NORTH_PURNIMANTA";
  const profile = TRADITION_PROFILES[profileId] ?? TRADITION_PROFILES.DRIK_NORTH_PURNIMANTA;
  const ayanamshaId = opts.ayanamshaId ?? profile.ayanamshaDefault;
  const sankrantis = [];
  const purnimas = [];
  const amavasyas = [];
  const ekadashis = [];
  const festivals = [];
  let prevSunRashi = -1;
  const startMs = Date.UTC(year, 0, 1, 6, 0, 0);
  const daysInYear = year % 4 === 0 && year % 100 !== 0 || year % 400 === 0 ? 366 : 365;
  for (let i = 0; i < daysInYear; i++) {
    const d = new Date(startMs + i * 864e5);
    const dateStr = formatInTimezone(d, opts.timeZone, false).slice(0, 10);
    const sunEv = computeSunDayEvents(dateStr, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone);
    const refDate = sunEv.sunrise.utcIso ? new Date(sunEv.sunrise.utcIso) : localDateTimeToUtcDate(dateStr, "06:00:00", opts.timeZone);
    const p = computePanchangAt(refDate, opts.latitudeDeg, opts.longitudeDeg, opts.timeZone, ayanamshaId);
    const cal = computeCalendarAt(
      refDate,
      opts.latitudeDeg,
      opts.longitudeDeg,
      opts.timeZone,
      ayanamshaId,
      profile.lunarMonthSystem
    );
    if (prevSunRashi !== -1 && p.sunRashi.number !== prevSunRashi) {
      sankrantis.push({
        date: dateStr,
        rashi: `${p.sunRashi.sanskrit} Sankranti`,
        timeLocal: cal.solarMonth.previousSankranti?.localFormatted ?? dateStr
      });
    }
    prevSunRashi = p.sunRashi.number;
    if (p.tithi.meta.number === 15) {
      purnimas.push({
        date: dateStr,
        monthAmanta: cal.amantaMonth.english,
        monthPurnimanta: cal.purnimantaMonth.english,
        endLocal: p.tithi.endLocalFormatted
      });
    }
    if (p.tithi.meta.number === 30) {
      amavasyas.push({
        date: dateStr,
        monthAmanta: cal.amantaMonth.english,
        endLocal: p.tithi.endLocalFormatted
      });
    }
    if (p.tithi.meta.pakshaNumber === 11) {
      ekadashis.push({
        date: dateStr,
        paksha: p.tithi.meta.paksha,
        month: cal.activeMonthName
      });
    }
    for (const f of cal.festivalsToday) {
      festivals.push({ date: dateStr, name: f.name, rule: f.rule });
    }
  }
  return {
    year,
    observer: {
      locationName: opts.locationName ?? "Custom Coordinates",
      latitudeDeg: opts.latitudeDeg,
      longitudeDeg: opts.longitudeDeg,
      timeZone: opts.timeZone
    },
    ayanamshaId,
    profile,
    counts: {
      sankrantis: sankrantis.length,
      purnimas: purnimas.length,
      amavasyas: amavasyas.length,
      ekadashis: ekadashis.length,
      festivals: festivals.length
    },
    sankrantis,
    purnimas,
    amavasyas,
    ekadashis,
    festivals
  };
}

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT || 3e3);
var responseCache = /* @__PURE__ */ new Map();
var calculationLogs = [];
var apiKeys = [
  {
    id: "default-open",
    label: "Public Workbench Key",
    keyPrefix: "dgv_public_****",
    createdUtc: (/* @__PURE__ */ new Date()).toISOString()
  }
];
function cachedCompute(cacheKey, ttlMs, endpoint, params, fn) {
  const start = performance.now();
  const now = Date.now();
  const hit = responseCache.get(cacheKey);
  if (hit && hit.expiresAt > now) {
    const durationMs2 = Number((performance.now() - start).toFixed(2));
    recordLog(endpoint, durationMs2, true, params);
    return { data: hit.payload, cacheHit: true, durationMs: durationMs2 };
  }
  const data = fn();
  if (responseCache.size > 150) {
    const oldest = responseCache.keys().next().value;
    if (oldest) responseCache.delete(oldest);
  }
  responseCache.set(cacheKey, { expiresAt: now + ttlMs, payload: data });
  const durationMs = Number((performance.now() - start).toFixed(2));
  recordLog(endpoint, durationMs, false, params);
  return { data, cacheHit: false, durationMs };
}
function recordLog(endpoint, durationMs, cacheHit, params) {
  calculationLogs.unshift({
    id: crypto.randomUUID().slice(0, 8),
    endpoint,
    timestampUtc: (/* @__PURE__ */ new Date()).toISOString(),
    durationMs,
    cacheHit,
    params
  });
  if (calculationLogs.length > 100) calculationLogs.pop();
}
function parseQueryParams(req) {
  const q = req.query;
  const locationId = typeof q.locationId === "string" ? q.locationId : void 0;
  const matchedLoc = locationId ? INDIA_GEO_DATABASE.find((l) => l.id === locationId) : void 0;
  const lat = q.lat !== void 0 ? Number(q.lat) : matchedLoc?.latitudeDeg ?? 23.1765;
  const lon = q.lon !== void 0 ? Number(q.lon) : matchedLoc?.longitudeDeg ?? 75.7885;
  const tz = typeof q.tz === "string" && q.tz.trim() ? q.tz.trim() : matchedLoc?.timeZone ?? "Asia/Kolkata";
  const locationName = typeof q.locationName === "string" && q.locationName.trim() ? q.locationName.trim() : matchedLoc?.name ?? "Ujjain (Reference)";
  const safeLat = Number.isFinite(lat) ? Math.max(-89.5, Math.min(89.5, lat)) : 23.1765;
  const safeLon = Number.isFinite(lon) ? Math.max(-180, Math.min(180, lon)) : 75.7885;
  const ayanamshaRaw = typeof q.ayanamsha === "string" ? q.ayanamsha.toUpperCase() : "LAHIRI";
  const ayanamshaId = ayanamshaRaw in AYANAMSHA_PROFILES ? ayanamshaRaw : "LAHIRI";
  const profileRaw = typeof q.profile === "string" ? q.profile.toUpperCase() : "DRIK_NORTH_PURNIMANTA";
  const traditionProfileId = profileRaw in TRADITION_PROFILES ? profileRaw : "DRIK_NORTH_PURNIMANTA";
  const convRaw = typeof q.convention === "string" ? q.convention.toUpperCase() : "PROPORTIONAL_DINAMANA";
  const ghatiConvention = convRaw === "FIXED_TRADITIONAL" ? "FIXED_TRADITIONAL" : "PROPORTIONAL_DINAMANA";
  const nodeRaw = typeof q.nodeMode === "string" ? q.nodeMode.toUpperCase() : "TRUE_NODE";
  const nodeMode = nodeRaw === "MEAN_NODE" ? "MEAN_NODE" : "TRUE_NODE";
  let dateObj = /* @__PURE__ */ new Date();
  if (typeof q.iso === "string" && q.iso.trim()) {
    const parsed = new Date(q.iso.trim());
    if (!Number.isNaN(parsed.getTime())) dateObj = parsed;
  } else if (typeof q.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(q.date.trim())) {
    const timeStr = typeof q.time === "string" && /^\d{2}:\d{2}(:\d{2})?$/.test(q.time.trim()) ? q.time.trim() : "12:00:00";
    dateObj = localDateTimeToUtcDate(q.date.trim(), timeStr, tz);
  }
  const dateStr = typeof q.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(q.date.trim()) ? q.date.trim() : getLocalDateString(dateObj, tz);
  const janmaNakshatraNum = q.janmaNakshatra ? Number(q.janmaNakshatra) : 1;
  const janmaRashiNum = q.janmaRashi ? Number(q.janmaRashi) : 1;
  return {
    dateObj,
    dateStr,
    latitudeDeg: safeLat,
    longitudeDeg: safeLon,
    timeZone: tz,
    locationName,
    ayanamshaId,
    traditionProfileId,
    ghatiConvention,
    nodeMode,
    janmaNakshatraNum: Number.isFinite(janmaNakshatraNum) ? janmaNakshatraNum : 1,
    janmaRashiNum: Number.isFinite(janmaRashiNum) ? janmaRashiNum : 1
  };
}
function sendApi(res, data, meta) {
  res.json({
    apiVersion: "v1",
    engine: "DG VEDIC ENGINE",
    developer: "DG Developers",
    generatedUtc: (/* @__PURE__ */ new Date()).toISOString(),
    ...meta,
    data
  });
}
async function createServer() {
  const app = express();
  app.use(express.json());
  const api = express.Router();
  api.get("/health", (_req, res) => {
    sendApi(res, {
      status: "operational",
      modules: [
        "math-foundation",
        "solar-lunar-planetary-ephemeris",
        "vedic-ayanamsha-graha",
        "panchang-5-limbs",
        "ghati-pala-bidirectional",
        "choghadiya",
        "lagna",
        "muhurta-profiles",
        "calendar-special-yogas",
        "india-geo-db",
        "traditional-rule-db"
      ],
      geoRecords: INDIA_GEO_DATABASE.length,
      rulesCount: TRADITIONAL_RULE_DATABASE.length
    });
  });
  api.get("/time/current-status", (req, res) => {
    const p = parseQueryParams(req);
    const now = /* @__PURE__ */ new Date();
    const status = getMomentStatus({
      date: now,
      latitudeDeg: p.latitudeDeg,
      longitudeDeg: p.longitudeDeg,
      timeZone: p.timeZone,
      locationName: p.locationName,
      ayanamshaId: p.ayanamshaId,
      traditionProfileId: p.traditionProfileId,
      ghatiConvention: p.ghatiConvention,
      nodeMode: p.nodeMode,
      janmaNakshatraNum: p.janmaNakshatraNum,
      janmaRashiNum: p.janmaRashiNum
    });
    recordLog("/api/v1/time/current-status", 0, false, { lat: p.latitudeDeg, lon: p.longitudeDeg });
    sendApi(res, status);
  });
  api.get("/time/status-at", (req, res) => {
    const p = parseQueryParams(req);
    const key = `status-at:${p.dateObj.toISOString()}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.traditionProfileId}:${p.ghatiConvention}:${p.nodeMode}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      6e4,
      "/api/v1/time/status-at",
      { iso: p.dateObj.toISOString(), lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => getMomentStatus({
        date: p.dateObj,
        latitudeDeg: p.latitudeDeg,
        longitudeDeg: p.longitudeDeg,
        timeZone: p.timeZone,
        locationName: p.locationName,
        ayanamshaId: p.ayanamshaId,
        traditionProfileId: p.traditionProfileId,
        ghatiConvention: p.ghatiConvention,
        nodeMode: p.nodeMode,
        janmaNakshatraNum: p.janmaNakshatraNum,
        janmaRashiNum: p.janmaRashiNum
      })
    );
    sendApi(res, data, { cacheHit, computeMs: durationMs });
  });
  api.get("/time/next-transitions", (req, res) => {
    const p = parseQueryParams(req);
    const status = getMomentStatus({
      date: p.dateObj,
      latitudeDeg: p.latitudeDeg,
      longitudeDeg: p.longitudeDeg,
      timeZone: p.timeZone,
      locationName: p.locationName,
      ayanamshaId: p.ayanamshaId,
      traditionProfileId: p.traditionProfileId,
      ghatiConvention: p.ghatiConvention,
      nodeMode: p.nodeMode
    });
    sendApi(res, {
      referenceUtc: p.dateObj.toISOString(),
      referenceLocal: status.timeScales.localFormatted,
      observer: status.observer,
      nextTransitions: status.nextTransitions
    });
  });
  api.get("/panchang/daily", (req, res) => {
    const p = parseQueryParams(req);
    const key = `daily:${p.dateStr}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.traditionProfileId}:${p.ghatiConvention}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      3e5,
      "/api/v1/panchang/daily",
      { date: p.dateStr, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => getDailyPanchang(p.dateStr, p)
    );
    sendApi(res, data, { cacheHit, computeMs: durationMs });
  });
  api.get("/panchang/monthly", (req, res) => {
    const p = parseQueryParams(req);
    const nowLocal = p.dateStr.split("-").map(Number);
    const year = req.query.year ? Number(req.query.year) : nowLocal[0];
    const month = req.query.month ? Number(req.query.month) : nowLocal[1];
    const compact = req.query.compact === "true";
    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
      res.status(400).json({ error: "Invalid year or month (1..12)." });
      return;
    }
    const key = `monthly:${year}-${month}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.traditionProfileId}:${compact}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      6e5,
      "/api/v1/panchang/monthly",
      { year, month, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => getMonthlyPanchang(year, month, p, !compact)
    );
    sendApi(res, data, { cacheHit, computeMs: durationMs });
  });
  api.get("/panchang/yearly", (req, res) => {
    const p = parseQueryParams(req);
    const year = req.query.year ? Number(req.query.year) : Number(p.dateStr.slice(0, 4));
    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      res.status(400).json({ error: "Year must be between 1900 and 2100." });
      return;
    }
    const key = `yearly:${year}:${p.latitudeDeg}:${p.longitudeDeg}:${p.timeZone}:${p.ayanamshaId}:${p.traditionProfileId}`;
    const { data, cacheHit, durationMs } = cachedCompute(
      key,
      36e5,
      "/api/v1/panchang/yearly",
      { year, lat: p.latitudeDeg, lon: p.longitudeDeg },
      () => getYearlyPanchang(year, p)
    );
    sendApi(res, data, { cacheHit, computeMs: durationMs });
  });
  api.get("/tithi", (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, { tithi: pan.tithi, atSunrise: pan.atSunrise.tithi, atSunset: pan.atSunset.tithi });
  });
  api.get("/nakshatra", (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, { nakshatra: pan.nakshatra, pada: pan.pada, atSunrise: pan.atSunrise.nakshatra, atSunset: pan.atSunset.nakshatra });
  });
  api.get("/pada", (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, pan.pada);
  });
  api.get("/yoga", (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, pan.yoga);
  });
  api.get("/karana", (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, pan.karana);
  });
  api.get("/choghadiya", (req, res) => {
    const p = parseQueryParams(req);
    sendApi(res, computeChoghadiyaAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone));
  });
  api.get("/lagna", (req, res) => {
    const p = parseQueryParams(req);
    const current = computeLagnaAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    const dailyIntervals = computeDailyLagnaIntervals(
      p.dateStr,
      p.latitudeDeg,
      p.longitudeDeg,
      p.timeZone,
      p.ayanamshaId,
      p.dateObj
    );
    sendApi(res, { current, dailyIntervals });
  });
  api.get("/muhurta", (req, res) => {
    const p = parseQueryParams(req);
    sendApi(
      res,
      computeMuhurtasAt(
        p.dateObj,
        p.latitudeDeg,
        p.longitudeDeg,
        p.timeZone,
        p.traditionProfileId,
        p.ayanamshaId
      )
    );
  });
  api.get("/ghati-pala", (req, res) => {
    const p = parseQueryParams(req);
    const fixed = timestampToGhatiPala(
      p.dateObj,
      p.latitudeDeg,
      p.longitudeDeg,
      p.timeZone,
      "FIXED_TRADITIONAL"
    );
    const proportional = timestampToGhatiPala(
      p.dateObj,
      p.latitudeDeg,
      p.longitudeDeg,
      p.timeZone,
      "PROPORTIONAL_DINAMANA"
    );
    sendApi(res, {
      selectedConvention: p.ghatiConvention,
      activeReading: p.ghatiConvention === "FIXED_TRADITIONAL" ? fixed : proportional,
      fixedTraditional: fixed,
      proportionalDinamana: proportional
    });
  });
  api.post("/ghati-pala/convert", (req, res) => {
    const body = req.body || {};
    const dateStr = typeof body.date === "string" ? body.date : getLocalDateString(/* @__PURE__ */ new Date(), body.tz || "Asia/Kolkata");
    const lat = Number(body.lat ?? 23.1765);
    const lon = Number(body.lon ?? 75.7885);
    const tz = String(body.tz || "Asia/Kolkata");
    const conv = body.convention === "FIXED_TRADITIONAL" ? "FIXED_TRADITIONAL" : "PROPORTIONAL_DINAMANA";
    if (body.mode === "ghati_to_timestamp") {
      const g = Number(body.ghati ?? 0);
      const pa = Number(body.pala ?? 0);
      const vi = Number(body.vipala ?? 0);
      sendApi(res, ghatiPalaToTimestamp(dateStr, g, pa, vi, lat, lon, tz, conv));
      return;
    }
    const timeStr = typeof body.time === "string" ? body.time : "12:00:00";
    const dt = body.iso ? new Date(body.iso) : localDateTimeToUtcDate(dateStr, timeStr, tz);
    sendApi(res, timestampToGhatiPala(dt, lat, lon, tz, conv));
  });
  api.get("/sun", (req, res) => {
    const p = parseQueryParams(req);
    const status = getMomentStatus({ ...p, date: p.dateObj });
    sendApi(res, {
      ...status.sun,
      calendarAyana: status.calendar.ayana,
      sankranti: status.calendar.solarMonth
    });
  });
  api.get("/moon", (req, res) => {
    const p = parseQueryParams(req);
    const status = getMomentStatus({ ...p, date: p.dateObj });
    sendApi(res, {
      ...status.moon,
      rashi: status.panchang.moonRashi,
      nakshatra: status.panchang.nakshatra,
      pada: status.panchang.pada,
      nextPurnima: status.calendar.nextPurnima,
      nextAmavasya: status.calendar.nextAmavasya
    });
  });
  api.get("/graha/positions", (req, res) => {
    const p = parseQueryParams(req);
    sendApi(res, computeAllGrahas(p.dateObj, p.timeZone, p.ayanamshaId, p.nodeMode, true));
  });
  api.get("/planetary-events", (req, res) => {
    const p = parseQueryParams(req);
    const graha = computeAllGrahas(p.dateObj, p.timeZone, p.ayanamshaId, p.nodeMode, true);
    const riseSets = {
      mangal: computePlanetDayRiseSet("mars", p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
      budha: computePlanetDayRiseSet("mercury", p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
      guru: computePlanetDayRiseSet("jupiter", p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
      shukra: computePlanetDayRiseSet("venus", p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone),
      shani: computePlanetDayRiseSet("saturn", p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone)
    };
    const sunDay = computeSunDayEvents(p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone);
    const moonDay = computeMoonDayEvents(p.dateStr, p.latitudeDeg, p.longitudeDeg, p.timeZone);
    sendApi(res, {
      grahas: graha.grahas,
      planetaryWars: graha.planetaryWars,
      combustionRule: graha.combustionRule,
      riseSets,
      sunDay,
      moonDay
    });
  });
  api.get("/rashi", (req, res) => {
    const p = parseQueryParams(req);
    const graha = computeAllGrahas(p.dateObj, p.timeZone, p.ayanamshaId, p.nodeMode, false);
    const lagna = computeLagnaAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, {
      allRashis: RASHIS,
      lagnaRashi: lagna.currentRashi,
      grahaRashis: graha.grahas.map((g) => ({
        graha: g.english,
        rashi: g.rashi,
        degreeInRashiDms: g.degreeInRashiDms
      }))
    });
  });
  api.get("/tara-bala", (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, computeTaraBala(p.janmaNakshatraNum, pan.nakshatra.meta.number));
  });
  api.get("/chandra-bala", (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, computeChandraBala(p.janmaRashiNum, pan.moonRashi.number));
  });
  api.get("/calendar", (req, res) => {
    const p = parseQueryParams(req);
    const profile = TRADITION_PROFILES[p.traditionProfileId];
    sendApi(
      res,
      computeCalendarAt(
        p.dateObj,
        p.latitudeDeg,
        p.longitudeDeg,
        p.timeZone,
        p.ayanamshaId,
        profile.lunarMonthSystem
      )
    );
  });
  api.get("/special-yogas", (req, res) => {
    const p = parseQueryParams(req);
    const pan = computePanchangAt(p.dateObj, p.latitudeDeg, p.longitudeDeg, p.timeZone, p.ayanamshaId);
    sendApi(res, computeSpecialYogas(pan, p.janmaNakshatraNum, p.janmaRashiNum));
  });
  api.get("/locations", (req, res) => {
    const results = searchLocations({
      query: typeof req.query.q === "string" ? req.query.q : void 0,
      stateOrUt: typeof req.query.state === "string" ? req.query.state : void 0,
      district: typeof req.query.district === "string" ? req.query.district : void 0,
      settlementType: typeof req.query.type === "string" ? req.query.type : void 0
    });
    sendApi(res, {
      summary: getStatesAndUTsSummary(),
      count: results.length,
      locations: results
    });
  });
  api.post("/locations/validate", (req, res) => {
    const validation = validateGeoRecord(req.body || {});
    if (!validation.valid) {
      res.status(400).json(validation);
      return;
    }
    sendApi(res, validation);
  });
  api.get("/rules", (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.toLowerCase() : "";
    const rules = q ? TRADITIONAL_RULE_DATABASE.filter(
      (r) => r.ruleName.toLowerCase().includes(q) || r.ruleId.toLowerCase().includes(q) || r.sourceReference.toLowerCase().includes(q) || r.calculationFormula.toLowerCase().includes(q)
    ) : TRADITIONAL_RULE_DATABASE;
    sendApi(res, { count: rules.length, rules });
  });
  api.get("/profiles", (_req, res) => {
    sendApi(res, {
      ayanamshas: Object.values(AYANAMSHA_PROFILES),
      traditionProfiles: Object.values(TRADITION_PROFILES)
    });
  });
  api.get("/logs", (_req, res) => {
    sendApi(res, { count: calculationLogs.length, logs: calculationLogs.slice(0, 30) });
  });
  api.get("/keys", (_req, res) => {
    sendApi(res, { keys: apiKeys });
  });
  api.post("/keys", (req, res) => {
    const label = typeof req.body?.label === "string" && req.body.label.trim() ? req.body.label.trim() : "Client App Key";
    const rawKey = `dgv_${crypto.randomBytes(12).toString("hex")}`;
    const entry = {
      id: crypto.randomUUID().slice(0, 8),
      label,
      keyPrefix: `${rawKey.slice(0, 10)}****`,
      createdUtc: (/* @__PURE__ */ new Date()).toISOString()
    };
    apiKeys.push(entry);
    sendApi(res, { entry, secretOnce: rawKey });
  });
  app.use("/api/v1", api);
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`DG Vedic Engine running at http://0.0.0.0:${PORT}`);
  });
}
createServer();
