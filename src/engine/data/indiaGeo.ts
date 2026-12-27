/**
 * DG VEDIC ENGINE — India & Reference Geographical Database
 *
 * Covers all 28 States and 8 Union Territories of India with accurate WGS84
 * Latitude, Longitude, Elevation (m), IANA Timezone, District, Subdistrict/Tehsil,
 * Settlement Type (City, Town, District HQ, Village, Observatory), plus import/validation utilities.
 *
 * Note: Never assumes a district headquarters represents all coordinates within the district;
 * separate tehsil, town, and village records preserve local sunrise/sunset precision.
 */

export type SettlementType = 'City' | 'Town' | 'Village' | 'Observatory';

export interface GeoLocation {
  id: string;
  name: string;
  hindiName: string;
  country: string;
  stateOrUt: string;
  isUnionTerritory: boolean;
  district: string;
  subdistrictTehsil: string;
  settlementType: SettlementType;
  latitudeDeg: number;
  longitudeDeg: number;
  elevationMeters: number;
  timeZone: string;
}

export const INDIA_GEO_DATABASE: GeoLocation[] = [
  // Sacred & Astronomical Reference Observatories
  { id: 'in-mp-ujjain', name: 'Ujjain (Mahakaleshwar / Prime Meridian)', hindiName: 'उज्जैन', country: 'India', stateOrUt: 'Madhya Pradesh', isUnionTerritory: false, district: 'Ujjain', subdistrictTehsil: 'Ujjain', settlementType: 'Observatory', latitudeDeg: 23.1765, longitudeDeg: 75.7885, elevationMeters: 491, timeZone: 'Asia/Kolkata' },
  { id: 'in-up-varanasi', name: 'Varanasi (Kashi)', hindiName: 'वाराणसी', country: 'India', stateOrUt: 'Uttar Pradesh', isUnionTerritory: false, district: 'Varanasi', subdistrictTehsil: 'Varanasi Sadar', settlementType: 'City', latitudeDeg: 25.3176, longitudeDeg: 82.9739, elevationMeters: 81, timeZone: 'Asia/Kolkata' },
  { id: 'in-dl-newdelhi', name: 'New Delhi (Jantar Mantar)', hindiName: 'नई दिल्ली', country: 'India', stateOrUt: 'Delhi', isUnionTerritory: true, district: 'New Delhi', subdistrictTehsil: 'Connaught Place', settlementType: 'City', latitudeDeg: 28.6139, longitudeDeg: 77.209, elevationMeters: 216, timeZone: 'Asia/Kolkata' },
  { id: 'in-up-prayagraj', name: 'Prayagraj (Sangam)', hindiName: 'प्रयागराज', country: 'India', stateOrUt: 'Uttar Pradesh', isUnionTerritory: false, district: 'Prayagraj', subdistrictTehsil: 'Sadar', settlementType: 'City', latitudeDeg: 25.4358, longitudeDeg: 81.8463, elevationMeters: 98, timeZone: 'Asia/Kolkata' },
  { id: 'in-up-ayodhya', name: 'Ayodhya', hindiName: 'अयोध्या', country: 'India', stateOrUt: 'Uttar Pradesh', isUnionTerritory: false, district: 'Ayodhya', subdistrictTehsil: 'Sohawal', settlementType: 'City', latitudeDeg: 26.7922, longitudeDeg: 82.1998, elevationMeters: 93, timeZone: 'Asia/Kolkata' },
  { id: 'in-up-mathura', name: 'Mathura', hindiName: 'मथुरा', country: 'India', stateOrUt: 'Uttar Pradesh', isUnionTerritory: false, district: 'Mathura', subdistrictTehsil: 'Mathura', settlementType: 'City', latitudeDeg: 27.4924, longitudeDeg: 77.6737, elevationMeters: 174, timeZone: 'Asia/Kolkata' },
  { id: 'in-uk-haridwar', name: 'Haridwar', hindiName: 'हरिद्वार', country: 'India', stateOrUt: 'Uttarakhand', isUnionTerritory: false, district: 'Haridwar', subdistrictTehsil: 'Haridwar', settlementType: 'City', latitudeDeg: 29.9457, longitudeDeg: 78.1642, elevationMeters: 314, timeZone: 'Asia/Kolkata' },
  { id: 'in-uk-badrinath', name: 'Badrinath', hindiName: 'बद्रीनाथ', country: 'India', stateOrUt: 'Uttarakhand', isUnionTerritory: false, district: 'Chamoli', subdistrictTehsil: 'Joshimath', settlementType: 'Town', latitudeDeg: 30.7433, longitudeDeg: 79.4938, elevationMeters: 3100, timeZone: 'Asia/Kolkata' },
  { id: 'in-mh-mumbai', name: 'Mumbai', hindiName: 'मुंबई', country: 'India', stateOrUt: 'Maharashtra', isUnionTerritory: false, district: 'Mumbai City', subdistrictTehsil: 'Mumbai', settlementType: 'City', latitudeDeg: 19.076, longitudeDeg: 72.8777, elevationMeters: 14, timeZone: 'Asia/Kolkata' },
  { id: 'in-mh-pune', name: 'Pune', hindiName: 'पुणे', country: 'India', stateOrUt: 'Maharashtra', isUnionTerritory: false, district: 'Pune', subdistrictTehsil: 'Pune City', settlementType: 'City', latitudeDeg: 18.5204, longitudeDeg: 73.8567, elevationMeters: 560, timeZone: 'Asia/Kolkata' },
  { id: 'in-mh-nashik', name: 'Nashik (Trimbakeshwar)', hindiName: 'नासिक', country: 'India', stateOrUt: 'Maharashtra', isUnionTerritory: false, district: 'Nashik', subdistrictTehsil: 'Nashik', settlementType: 'City', latitudeDeg: 19.9975, longitudeDeg: 73.7898, elevationMeters: 584, timeZone: 'Asia/Kolkata' },
  { id: 'in-ka-bengaluru', name: 'Bengaluru', hindiName: 'बेंगलुरु', country: 'India', stateOrUt: 'Karnataka', isUnionTerritory: false, district: 'Bengaluru Urban', subdistrictTehsil: 'Bengaluru North', settlementType: 'City', latitudeDeg: 12.9716, longitudeDeg: 77.5946, elevationMeters: 920, timeZone: 'Asia/Kolkata' },
  { id: 'in-ka-udupi', name: 'Udupi', hindiName: 'उडुपी', country: 'India', stateOrUt: 'Karnataka', isUnionTerritory: false, district: 'Udupi', subdistrictTehsil: 'Udupi', settlementType: 'City', latitudeDeg: 13.3409, longitudeDeg: 74.7421, elevationMeters: 27, timeZone: 'Asia/Kolkata' },
  { id: 'in-tn-chennai', name: 'Chennai', hindiName: 'चेन्नई', country: 'India', stateOrUt: 'Tamil Nadu', isUnionTerritory: false, district: 'Chennai', subdistrictTehsil: 'Mylapore', settlementType: 'City', latitudeDeg: 13.0827, longitudeDeg: 80.2707, elevationMeters: 6, timeZone: 'Asia/Kolkata' },
  { id: 'in-tn-madurai', name: 'Madurai', hindiName: 'मदुरै', country: 'India', stateOrUt: 'Tamil Nadu', isUnionTerritory: false, district: 'Madurai', subdistrictTehsil: 'Madurai South', settlementType: 'City', latitudeDeg: 9.9252, longitudeDeg: 78.1198, elevationMeters: 134, timeZone: 'Asia/Kolkata' },
  { id: 'in-tn-kanchipuram', name: 'Kanchipuram', hindiName: 'कांचीपुरम', country: 'India', stateOrUt: 'Tamil Nadu', isUnionTerritory: false, district: 'Kanchipuram', subdistrictTehsil: 'Kanchipuram', settlementType: 'City', latitudeDeg: 12.8342, longitudeDeg: 79.7036, elevationMeters: 83, timeZone: 'Asia/Kolkata' },
  { id: 'in-wb-kolkata', name: 'Kolkata', hindiName: 'कोलकाता', country: 'India', stateOrUt: 'West Bengal', isUnionTerritory: false, district: 'Kolkata', subdistrictTehsil: 'Kolkata', settlementType: 'City', latitudeDeg: 22.5726, longitudeDeg: 88.3639, elevationMeters: 9, timeZone: 'Asia/Kolkata' },
  { id: 'in-rj-jaipur', name: 'Jaipur (Jantar Mantar)', hindiName: 'जयपुर', country: 'India', stateOrUt: 'Rajasthan', isUnionTerritory: false, district: 'Jaipur', subdistrictTehsil: 'Jaipur', settlementType: 'City', latitudeDeg: 26.9124, longitudeDeg: 75.7873, elevationMeters: 431, timeZone: 'Asia/Kolkata' },
  { id: 'in-rj-jaisalmer', name: 'Jaisalmer (Western Frontier)', hindiName: 'जैसलमेर', country: 'India', stateOrUt: 'Rajasthan', isUnionTerritory: false, district: 'Jaisalmer', subdistrictTehsil: 'Jaisalmer', settlementType: 'Town', latitudeDeg: 26.9157, longitudeDeg: 70.9083, elevationMeters: 225, timeZone: 'Asia/Kolkata' },
  { id: 'in-gj-ahmedabad', name: 'Ahmedabad', hindiName: 'अहमदाबाद', country: 'India', stateOrUt: 'Gujarat', isUnionTerritory: false, district: 'Ahmedabad', subdistrictTehsil: 'Ahmedabad City', settlementType: 'City', latitudeDeg: 23.0225, longitudeDeg: 72.5714, elevationMeters: 53, timeZone: 'Asia/Kolkata' },
  { id: 'in-gj-dwarka', name: 'Dwarka', hindiName: 'द्वारका', country: 'India', stateOrUt: 'Gujarat', isUnionTerritory: false, district: 'Devbhoomi Dwarka', subdistrictTehsil: 'Okhamandal', settlementType: 'Town', latitudeDeg: 22.2442, longitudeDeg: 68.9685, elevationMeters: 11, timeZone: 'Asia/Kolkata' },
  { id: 'in-ap-tirupati', name: 'Tirupati', hindiName: 'तिरुपति', country: 'India', stateOrUt: 'Andhra Pradesh', isUnionTerritory: false, district: 'Tirupati', subdistrictTehsil: 'Tirupati Urban', settlementType: 'City', latitudeDeg: 13.6288, longitudeDeg: 79.4192, elevationMeters: 162, timeZone: 'Asia/Kolkata' },
  { id: 'in-ap-visakhapatnam', name: 'Visakhapatnam', hindiName: 'विशाखापत्तनम', country: 'India', stateOrUt: 'Andhra Pradesh', isUnionTerritory: false, district: 'Visakhapatnam', subdistrictTehsil: 'Visakhapatnam Urban', settlementType: 'City', latitudeDeg: 17.6868, longitudeDeg: 83.2185, elevationMeters: 45, timeZone: 'Asia/Kolkata' },
  { id: 'in-ts-hyderabad', name: 'Hyderabad', hindiName: 'हैदराबाद', country: 'India', stateOrUt: 'Telangana', isUnionTerritory: false, district: 'Hyderabad', subdistrictTehsil: 'Shaikpet', settlementType: 'City', latitudeDeg: 17.385, longitudeDeg: 78.4867, elevationMeters: 542, timeZone: 'Asia/Kolkata' },
  { id: 'in-kl-thiruvananthapuram', name: 'Thiruvananthapuram', hindiName: 'तिरुवनंतपुरम', country: 'India', stateOrUt: 'Kerala', isUnionTerritory: false, district: 'Thiruvananthapuram', subdistrictTehsil: 'Thiruvananthapuram', settlementType: 'City', latitudeDeg: 8.5241, longitudeDeg: 76.9366, elevationMeters: 10, timeZone: 'Asia/Kolkata' },
  { id: 'in-kl-kochi', name: 'Kochi', hindiName: 'कोच्चि', country: 'India', stateOrUt: 'Kerala', isUnionTerritory: false, district: 'Ernakulam', subdistrictTehsil: 'Kanayannur', settlementType: 'City', latitudeDeg: 9.9312, longitudeDeg: 76.2673, elevationMeters: 3, timeZone: 'Asia/Kolkata' },
  { id: 'in-or-puri', name: 'Puri (Jagannath)', hindiName: 'पुरी', country: 'India', stateOrUt: 'Odisha', isUnionTerritory: false, district: 'Puri', subdistrictTehsil: 'Puri Sadar', settlementType: 'City', latitudeDeg: 19.8135, longitudeDeg: 85.8312, elevationMeters: 5, timeZone: 'Asia/Kolkata' },
  { id: 'in-or-bhubaneswar', name: 'Bhubaneswar', hindiName: 'भुवनेश्वर', country: 'India', stateOrUt: 'Odisha', isUnionTerritory: false, district: 'Khordha', subdistrictTehsil: 'Bhubaneswar', settlementType: 'City', latitudeDeg: 20.2961, longitudeDeg: 85.8245, elevationMeters: 45, timeZone: 'Asia/Kolkata' },
  { id: 'in-br-patna', name: 'Patna', hindiName: 'पटना', country: 'India', stateOrUt: 'Bihar', isUnionTerritory: false, district: 'Patna', subdistrictTehsil: 'Patna Sadar', settlementType: 'City', latitudeDeg: 25.5941, longitudeDeg: 85.1376, elevationMeters: 53, timeZone: 'Asia/Kolkata' },
  { id: 'in-br-gaya', name: 'Gaya', hindiName: 'गया', country: 'India', stateOrUt: 'Bihar', isUnionTerritory: false, district: 'Gaya', subdistrictTehsil: 'Gaya Town', settlementType: 'City', latitudeDeg: 24.7914, longitudeDeg: 85.0002, elevationMeters: 111, timeZone: 'Asia/Kolkata' },
  { id: 'in-jh-ranchi', name: 'Ranchi', hindiName: 'रांची', country: 'India', stateOrUt: 'Jharkhand', isUnionTerritory: false, district: 'Ranchi', subdistrictTehsil: 'Nagri', settlementType: 'City', latitudeDeg: 23.3441, longitudeDeg: 85.3096, elevationMeters: 651, timeZone: 'Asia/Kolkata' },
  { id: 'in-cg-raipur', name: 'Raipur', hindiName: 'रायपुर', country: 'India', stateOrUt: 'Chhattisgarh', isUnionTerritory: false, district: 'Raipur', subdistrictTehsil: 'Raipur', settlementType: 'City', latitudeDeg: 21.2514, longitudeDeg: 81.6296, elevationMeters: 298, timeZone: 'Asia/Kolkata' },
  { id: 'in-mp-bhopal', name: 'Bhopal', hindiName: 'भोपाल', country: 'India', stateOrUt: 'Madhya Pradesh', isUnionTerritory: false, district: 'Bhopal', subdistrictTehsil: 'Huzur', settlementType: 'City', latitudeDeg: 23.2599, longitudeDeg: 77.4126, elevationMeters: 527, timeZone: 'Asia/Kolkata' },
  { id: 'in-mp-morena', name: 'Morena', hindiName: 'मुरैना', country: 'India', stateOrUt: 'Madhya Pradesh', isUnionTerritory: false, district: 'Morena', subdistrictTehsil: 'Morena', settlementType: 'City', latitudeDeg: 26.4947, longitudeDeg: 77.994, elevationMeters: 177, timeZone: 'Asia/Kolkata' },
  { id: 'in-mp-porsa', name: 'Porsa', hindiName: 'पोरसा', country: 'India', stateOrUt: 'Madhya Pradesh', isUnionTerritory: false, district: 'Morena', subdistrictTehsil: 'Porsa', settlementType: 'Town', latitudeDeg: 26.6725, longitudeDeg: 78.3742, elevationMeters: 162, timeZone: 'Asia/Kolkata' },
  { id: 'in-mp-gwalior', name: 'Gwalior', hindiName: 'ग्वालियर', country: 'India', stateOrUt: 'Madhya Pradesh', isUnionTerritory: false, district: 'Gwalior', subdistrictTehsil: 'Gwalior', settlementType: 'City', latitudeDeg: 26.2183, longitudeDeg: 78.1828, elevationMeters: 211, timeZone: 'Asia/Kolkata' },
  { id: 'in-up-lucknow', name: 'Lucknow', hindiName: 'लखनऊ', country: 'India', stateOrUt: 'Uttar Pradesh', isUnionTerritory: false, district: 'Lucknow', subdistrictTehsil: 'Lucknow', settlementType: 'City', latitudeDeg: 26.8467, longitudeDeg: 80.9462, elevationMeters: 123, timeZone: 'Asia/Kolkata' },
  { id: 'in-hr-kurukshetra', name: 'Kurukshetra', hindiName: 'कुरुक्षेत्र', country: 'India', stateOrUt: 'Haryana', isUnionTerritory: false, district: 'Kurukshetra', subdistrictTehsil: 'Thanesar', settlementType: 'City', latitudeDeg: 29.9695, longitudeDeg: 76.8783, elevationMeters: 260, timeZone: 'Asia/Kolkata' },
  { id: 'in-pb-amritsar', name: 'Amritsar', hindiName: 'अमृतसर', country: 'India', stateOrUt: 'Punjab', isUnionTerritory: false, district: 'Amritsar', subdistrictTehsil: 'Amritsar-I', settlementType: 'City', latitudeDeg: 31.634, longitudeDeg: 74.8723, elevationMeters: 234, timeZone: 'Asia/Kolkata' },
  { id: 'in-hp-shimla', name: 'Shimla', hindiName: 'शिमला', country: 'India', stateOrUt: 'Himachal Pradesh', isUnionTerritory: false, district: 'Shimla', subdistrictTehsil: 'Shimla Urban', settlementType: 'City', latitudeDeg: 31.1048, longitudeDeg: 77.1734, elevationMeters: 2276, timeZone: 'Asia/Kolkata' },
  { id: 'in-as-guwahati', name: 'Guwahati (Kamakhya)', hindiName: 'गुवाहाटी', country: 'India', stateOrUt: 'Assam', isUnionTerritory: false, district: 'Kamrup Metropolitan', subdistrictTehsil: 'Guwahati', settlementType: 'City', latitudeDeg: 26.1445, longitudeDeg: 91.7362, elevationMeters: 55, timeZone: 'Asia/Kolkata' },
  { id: 'in-ar-itanagar', name: 'Itanagar', hindiName: 'ईटानगर', country: 'India', stateOrUt: 'Arunachal Pradesh', isUnionTerritory: false, district: 'Papum Pare', subdistrictTehsil: 'Itanagar', settlementType: 'City', latitudeDeg: 27.0844, longitudeDeg: 93.6053, elevationMeters: 350, timeZone: 'Asia/Kolkata' },
  { id: 'in-ar-dong', name: 'Dong Valley (Easternmost India)', hindiName: 'डोंग', country: 'India', stateOrUt: 'Arunachal Pradesh', isUnionTerritory: false, district: 'Anjaw', subdistrictTehsil: 'Walong', settlementType: 'Village', latitudeDeg: 28.1528, longitudeDeg: 97.0225, elevationMeters: 1240, timeZone: 'Asia/Kolkata' },
  { id: 'in-mn-imphal', name: 'Imphal', hindiName: 'इम्फाल', country: 'India', stateOrUt: 'Manipur', isUnionTerritory: false, district: 'Imphal West', subdistrictTehsil: 'Lamphelpat', settlementType: 'City', latitudeDeg: 24.817, longitudeDeg: 93.9368, elevationMeters: 786, timeZone: 'Asia/Kolkata' },
  { id: 'in-ml-shillong', name: 'Shillong', hindiName: 'शिलांग', country: 'India', stateOrUt: 'Meghalaya', isUnionTerritory: false, district: 'East Khasi Hills', subdistrictTehsil: 'Mylliem', settlementType: 'City', latitudeDeg: 25.5788, longitudeDeg: 91.8933, elevationMeters: 1496, timeZone: 'Asia/Kolkata' },
  { id: 'in-mz-aizawl', name: 'Aizawl', hindiName: 'आइजोल', country: 'India', stateOrUt: 'Mizoram', isUnionTerritory: false, district: 'Aizawl', subdistrictTehsil: 'Aizawl', settlementType: 'City', latitudeDeg: 23.7271, longitudeDeg: 92.7176, elevationMeters: 1132, timeZone: 'Asia/Kolkata' },
  { id: 'in-nl-kohima', name: 'Kohima', hindiName: 'कोहिमा', country: 'India', stateOrUt: 'Nagaland', isUnionTerritory: false, district: 'Kohima', subdistrictTehsil: 'Kohima Sadar', settlementType: 'City', latitudeDeg: 25.6751, longitudeDeg: 94.1086, elevationMeters: 1444, timeZone: 'Asia/Kolkata' },
  { id: 'in-sk-gangtok', name: 'Gangtok', hindiName: 'गंगटोक', country: 'India', stateOrUt: 'Sikkim', isUnionTerritory: false, district: 'Gangtok', subdistrictTehsil: 'Gangtok', settlementType: 'City', latitudeDeg: 27.3389, longitudeDeg: 88.6065, elevationMeters: 1650, timeZone: 'Asia/Kolkata' },
  { id: 'in-tr-agartala', name: 'Agartala', hindiName: 'अगरतला', country: 'India', stateOrUt: 'Tripura', isUnionTerritory: false, district: 'West Tripura', subdistrictTehsil: 'Sadar', settlementType: 'City', latitudeDeg: 23.8315, longitudeDeg: 91.2868, elevationMeters: 12, timeZone: 'Asia/Kolkata' },
  { id: 'in-ga-panaji', name: 'Panaji', hindiName: 'पणजी', country: 'India', stateOrUt: 'Goa', isUnionTerritory: false, district: 'North Goa', subdistrictTehsil: 'Tiswadi', settlementType: 'City', latitudeDeg: 15.4909, longitudeDeg: 73.8278, elevationMeters: 7, timeZone: 'Asia/Kolkata' },

  // Remaining Union Territories (all 8 UTs represented)
  { id: 'in-jk-srinagar', name: 'Srinagar', hindiName: 'श्रीनगर', country: 'India', stateOrUt: 'Jammu and Kashmir', isUnionTerritory: true, district: 'Srinagar', subdistrictTehsil: 'Srinagar South', settlementType: 'City', latitudeDeg: 34.0837, longitudeDeg: 74.7973, elevationMeters: 1585, timeZone: 'Asia/Kolkata' },
  { id: 'in-la-leh', name: 'Leh', hindiName: 'लेह', country: 'India', stateOrUt: 'Ladakh', isUnionTerritory: true, district: 'Leh', subdistrictTehsil: 'Leh', settlementType: 'Town', latitudeDeg: 34.1526, longitudeDeg: 77.5771, elevationMeters: 3500, timeZone: 'Asia/Kolkata' },
  { id: 'in-ch-chandigarh', name: 'Chandigarh', hindiName: 'चंडीगढ़', country: 'India', stateOrUt: 'Chandigarh', isUnionTerritory: true, district: 'Chandigarh', subdistrictTehsil: 'Chandigarh', settlementType: 'City', latitudeDeg: 30.7333, longitudeDeg: 76.7794, elevationMeters: 321, timeZone: 'Asia/Kolkata' },
  { id: 'in-py-puducherry', name: 'Puducherry', hindiName: 'पुदुचेरी', country: 'India', stateOrUt: 'Puducherry', isUnionTerritory: true, district: 'Puducherry', subdistrictTehsil: 'Puducherry', settlementType: 'City', latitudeDeg: 11.9416, longitudeDeg: 79.8083, elevationMeters: 3, timeZone: 'Asia/Kolkata' },
  { id: 'in-an-portblair', name: 'Sri Vijaya Puram (Port Blair)', hindiName: 'श्री विजयपुरम', country: 'India', stateOrUt: 'Andaman and Nicobar Islands', isUnionTerritory: true, district: 'South Andaman', subdistrictTehsil: 'Port Blair', settlementType: 'City', latitudeDeg: 11.6234, longitudeDeg: 92.7265, elevationMeters: 16, timeZone: 'Asia/Kolkata' },
  { id: 'in-dn-daman', name: 'Daman', hindiName: 'दमन', country: 'India', stateOrUt: 'Dadra and Nagar Haveli and Daman and Diu', isUnionTerritory: true, district: 'Daman', subdistrictTehsil: 'Daman', settlementType: 'Town', latitudeDeg: 20.3974, longitudeDeg: 72.8328, elevationMeters: 5, timeZone: 'Asia/Kolkata' },
  { id: 'in-ld-kavaratti', name: 'Kavaratti', hindiName: 'कवरत्ती', country: 'India', stateOrUt: 'Lakshadweep', isUnionTerritory: true, district: 'Lakshadweep', subdistrictTehsil: 'Kavaratti', settlementType: 'Town', latitudeDeg: 10.5593, longitudeDeg: 72.6358, elevationMeters: 2, timeZone: 'Asia/Kolkata' },

  // Sub-district / Village precision demonstrations (showing distinct coordinates from District HQ)
  { id: 'in-up-varanasi-pindra', name: 'Pindra (Varanasi Tehsil)', hindiName: 'पिंडरा', country: 'India', stateOrUt: 'Uttar Pradesh', isUnionTerritory: false, district: 'Varanasi', subdistrictTehsil: 'Pindra', settlementType: 'Village', latitudeDeg: 25.4426, longitudeDeg: 82.7851, elevationMeters: 82, timeZone: 'Asia/Kolkata' },
  { id: 'in-mh-pune-baramati', name: 'Baramati', hindiName: 'बारामती', country: 'India', stateOrUt: 'Maharashtra', isUnionTerritory: false, district: 'Pune', subdistrictTehsil: 'Baramati', settlementType: 'Town', latitudeDeg: 18.1506, longitudeDeg: 74.5768, elevationMeters: 548, timeZone: 'Asia/Kolkata' },
  { id: 'in-rj-jaipur-chomu', name: 'Chomu', hindiName: 'चौमूं', country: 'India', stateOrUt: 'Rajasthan', isUnionTerritory: false, district: 'Jaipur', subdistrictTehsil: 'Chomu', settlementType: 'Town', latitudeDeg: 27.162, longitudeDeg: 75.722, elevationMeters: 465, timeZone: 'Asia/Kolkata' },
  { id: 'in-uk-rudraprayag-kedarnath', name: 'Kedarnath', hindiName: 'केदारनाथ', country: 'India', stateOrUt: 'Uttarakhand', isUnionTerritory: false, district: 'Rudraprayag', subdistrictTehsil: 'Ukhimath', settlementType: 'Village', latitudeDeg: 30.7346, longitudeDeg: 79.0669, elevationMeters: 3583, timeZone: 'Asia/Kolkata' },
  { id: 'in-gj-gir-somnath', name: 'Somnath (Prabhas Patan)', hindiName: 'सोमनाथ', country: 'India', stateOrUt: 'Gujarat', isUnionTerritory: false, district: 'Gir Somnath', subdistrictTehsil: 'Patan-Veraval', settlementType: 'Town', latitudeDeg: 20.888, longitudeDeg: 70.4012, elevationMeters: 8, timeZone: 'Asia/Kolkata' },
  { id: 'in-tn-ramanathapuram-rameswaram', name: 'Rameswaram', hindiName: 'रामेश्वरम', country: 'India', stateOrUt: 'Tamil Nadu', isUnionTerritory: false, district: 'Ramanathapuram', subdistrictTehsil: 'Rameswaram', settlementType: 'Town', latitudeDeg: 9.2876, longitudeDeg: 79.3129, elevationMeters: 10, timeZone: 'Asia/Kolkata' },
  { id: 'in-mp-khandwa-omkareshwar', name: 'Omkareshwar', hindiName: 'ओंकारेश्वर', country: 'India', stateOrUt: 'Madhya Pradesh', isUnionTerritory: false, district: 'Khandwa', subdistrictTehsil: 'Punasa', settlementType: 'Town', latitudeDeg: 22.2455, longitudeDeg: 76.1511, elevationMeters: 185, timeZone: 'Asia/Kolkata' },

  // Global Reference Locations (verifying arbitrary timezones & latitudes)
  { id: 'gl-gb-greenwich', name: 'Greenwich Observatory', hindiName: 'ग्रीनविच', country: 'United Kingdom', stateOrUt: 'Greater London', isUnionTerritory: false, district: 'Greenwich', subdistrictTehsil: 'Royal Borough', settlementType: 'Observatory', latitudeDeg: 51.4769, longitudeDeg: -0.0005, elevationMeters: 46, timeZone: 'Europe/London' },
  { id: 'gl-us-newyork', name: 'New York', hindiName: 'न्यूयॉर्क', country: 'United States', stateOrUt: 'New York', isUnionTerritory: false, district: 'New York County', subdistrictTehsil: 'Manhattan', settlementType: 'City', latitudeDeg: 40.7128, longitudeDeg: -74.006, elevationMeters: 10, timeZone: 'America/New_York' },
  { id: 'gl-jp-tokyo', name: 'Tokyo', hindiName: 'टोक्यो', country: 'Japan', stateOrUt: 'Tokyo', isUnionTerritory: false, district: 'Chiyoda', subdistrictTehsil: 'Chiyoda', settlementType: 'City', latitudeDeg: 35.6762, longitudeDeg: 139.6503, elevationMeters: 40, timeZone: 'Asia/Tokyo' },
];

export interface GeoValidationResult {
  valid: boolean;
  errors: string[];
  normalized?: GeoLocation;
}

/**
 * Validates and normalizes an imported location record.
 */
export function validateGeoRecord(raw: Partial<GeoLocation>): GeoValidationResult {
  const errors: string[] = [];
  if (!raw.name || raw.name.trim().length < 2) errors.push('Location name is required');
  if (typeof raw.latitudeDeg !== 'number' || raw.latitudeDeg < -90 || raw.latitudeDeg > 90) {
    errors.push('latitudeDeg must be in [-90, 90]');
  }
  if (typeof raw.longitudeDeg !== 'number' || raw.longitudeDeg < -180 || raw.longitudeDeg > 180) {
    errors.push('longitudeDeg must be in [-180, 180]');
  }
  if (!raw.timeZone) errors.push('IANA timeZone is required');

  if (errors.length > 0) return { valid: false, errors };

  return {
    valid: true,
    errors: [],
    normalized: {
      id: raw.id || `custom-${Date.now()}`,
      name: raw.name!.trim(),
      hindiName: raw.hindiName || raw.name!.trim(),
      country: raw.country || 'India',
      stateOrUt: raw.stateOrUt || 'Custom',
      isUnionTerritory: Boolean(raw.isUnionTerritory),
      district: raw.district || 'Custom',
      subdistrictTehsil: raw.subdistrictTehsil || 'Custom',
      settlementType: raw.settlementType || 'Town',
      latitudeDeg: raw.latitudeDeg!,
      longitudeDeg: raw.longitudeDeg!,
      elevationMeters: typeof raw.elevationMeters === 'number' ? raw.elevationMeters : 0,
      timeZone: raw.timeZone!,
    },
  };
}

/**
 * Searches India & global locations by query, state/UT, district, or settlement type.
 */
export function searchLocations(params: {
  query?: string;
  stateOrUt?: string;
  district?: string;
  settlementType?: string;
}): GeoLocation[] {
  const q = params.query?.trim().toLowerCase() || '';
  return INDIA_GEO_DATABASE.filter((loc) => {
    if (params.stateOrUt && loc.stateOrUt.toLowerCase() !== params.stateOrUt.toLowerCase()) {
      return false;
    }
    if (params.district && loc.district.toLowerCase() !== params.district.toLowerCase()) {
      return false;
    }
    if (
      params.settlementType &&
      loc.settlementType.toLowerCase() !== params.settlementType.toLowerCase()
    ) {
      return false;
    }
    if (!q) return true;
    return (
      loc.name.toLowerCase().includes(q) ||
      loc.hindiName.includes(q) ||
      loc.stateOrUt.toLowerCase().includes(q) ||
      loc.district.toLowerCase().includes(q) ||
      loc.subdistrictTehsil.toLowerCase().includes(q)
    );
  });
}

export function getStatesAndUTsSummary() {
  const states = new Set<string>();
  const uts = new Set<string>();
  for (const loc of INDIA_GEO_DATABASE) {
    if (loc.country !== 'India') continue;
    if (loc.isUnionTerritory) uts.add(loc.stateOrUt);
    else states.add(loc.stateOrUt);
  }
  return {
    indiaStatesCount: states.size,
    indiaUtsCount: uts.size,
    totalRecords: INDIA_GEO_DATABASE.length,
    states: Array.from(states).sort(),
    unionTerritories: Array.from(uts).sort(),
  };
}
