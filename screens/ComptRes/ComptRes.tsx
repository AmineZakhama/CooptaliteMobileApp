import {
  Dimensions,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  NativeSyntheticEvent,
  TextInputChangeEventData,
  Platform,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";

import Spacing from "../../constants/Spacing";
import Font from "../../constants/Font";
import Colors from "../../constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../types";
import SearchField from "../../components/SearchField";
import * as SecureStore from "expo-secure-store";
import _, { isEmpty, isNil } from "lodash";
import { useIsFocused } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";
import NotificationDropDown from "../../components/NotificationDropDown";
import LoadingDots from "react-native-loading-dots";
import {
  Avatar,
  Button,
  Card,
  IconButton,
  Text as TextPaper,
} from "react-native-paper";
import Icon, { Icons } from "../../components/Icons";
import moment from "moment";
import { toEuro } from "../../constants/Others";
import { BarChart, PieChart } from "react-native-chart-kit";

type Props = NativeStackScreenProps<RootStackParamList, "ComptRes">;

interface CompteResultat {
  _id: string;
  matricule: string;
  username: string;
  month: string;
  cout: {
    matricule: string;
    username: string;
    brut: number;
    chargesalariale: number;
    chargepatronale: number;
    coutglobal: number;
    pas: number;
    netpayer: number;
    HNO: number;
    nbjourtravailler: number;
    tjm: string;
    fraispro: number;
    fraisgestion: number;
    ticketscadeaux: number;
  };
  nbjFact: string;
  tjmFact: string;
  totalFact: string;
  provisionUtil: string;
  provisionEpargn: string;
  fraisGestion: string;
  fraispro: string;
  enveloppeSalariale: string;
  salaireBrut: string;
  provisionReserveFinBrut: string;
  chargeSocialFiscIndirectes: string;
  salaireNet: string;
  SoldeCA: string;
  SoldeCALabel: string;
  fraisProRembourse: string;
  totalVerseAvantImpot: string;
  tauxImpotSurRevenue: string;
  totalVerseNetImpot: string;
  HNO: string;
  DECumulChiffreAffaire: string;
  DECumulRemunerationBrut: string;
  DECumulRenumerationNetImpot: string;
  DESoldeCA: string;
  DEIDFC: string;
  DESoldeDispUtil: string;
  DESoldeCAOld: string;
  soldeDispoUtil: string;
  DESoldeDispUtilTJM: string;
  soldeDispoUtilJR: string;
  IDFC: string;
  __v: number;
}

const ComptRes: React.FC<Props> = ({ navigation: { navigate }, ...props }) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<{
    index: number;
    parvalue: string;
  }>({ index: 0, parvalue: "all" });
  const [avatar, setavatar] = useState<string>("");
  const [search, setsearch] = useState<string>("");
  const [userData, setuserData] = useState<any>();
  const [Loading, setLoading] = useState<boolean>(true);
  const [CRA, setCRA] = useState<any>({});
  const [NDF, setNDF] = useState<any>({});
  const [compteResultat, setCompteResultat] = useState<CompteResultat | null>(
    null
  );
  const [totalnb, settotalnb] = useState<any>(0);
  const [FilteredData, setFilteredData] = useState<any>([]);

  const Height = Dimensions.get("window").height - Spacing;
  const Width = Dimensions.get("window").width - Spacing;
  const viewRef = useRef<any>(null);
  const isFocused = useIsFocused();

  useEffect(() => {
    (async () => {
      const userData = await SecureStore.getItemAsync("user");
      if (userData) {
        setavatar(
          `https://www.cooptalite.fr:8443/upload/${
            JSON.parse(userData)?.profileData?.header?.avatar
          }`
        );
        setuserData(JSON.parse(userData));
      }
    })();
  }, []);

  useEffect(() => {
    if (!isEmpty(userData)) {
      (async () => {
        try {
          // Fetch CRA data
          const craResponse = await fetch(
            `https://www.cooptalite.fr:8443/api/cra/byMonth/${
              userData._id
            }/${moment().format("YYYY-MM")}`,
            {
              method: "GET",
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6Im84eDJ0NDB5Y3MiLCJzdWIiOiI2NGJkMzY5N2VjM2YxZjAyYzJjN2I1MzEiLCJyb2xlIjoibWVtYmVyIiwiaWF0IjoxNzI2MDUwNDA2fQ.-E9gHEZ0nJy1Gdg3mhWNi_UjRZUJfjxrSA2yQWUM0V4`,
              },
            }
          );
          const craData = await craResponse.json();

          if (craData.statusCode === 404 || !craData?.listOfActivity) {
            setCRA({ status: "not found" });
          } else {
            let totalnb = 0;
            const startOfMonth = moment().startOf("month").format("YYYY-MM-DD");
            const endOfMonth = moment()
              .month(moment().month() + 1)
              .startOf("month")
              .format("YYYY-MM-DD");

            craData?.listOfActivity
              .filter(
                (ev: any) =>
                  ev.extendedProps.categorie === "travail" &&
                  !_.lowerCase(ev.extendedProps.activity).includes(
                    "astreinte"
                  ) &&
                  !_.lowerCase(ev.extendedProps.activity).includes("hno")
              )
              .filter(
                (ev: any) =>
                  moment(ev.start, "YYYY-MM-DD").isSameOrAfter(startOfMonth) &&
                  moment(ev.end, "YYYY-MM-DD").isSameOrBefore(endOfMonth)
              )
              .forEach((ev: any) => {
                const diffday = moment(ev.end, "YYYY-MM-DD").diff(
                  moment(ev.start, "YYYY-MM-DD"),
                  "days"
                );
                totalnb +=
                  diffday === 0
                    ? Number(ev.extendedProps.nb)
                    : diffday * Number(ev.extendedProps.nb);
              });

            settotalnb(totalnb);
            setCRA(craData);
          }

          // Fetch NDF data
          const ndfResponse = await fetch(
            `https://www.cooptalite.fr:8443/api/NoteFrais/user/latest/${userData._id}`,
            {
              method: "GET",
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6Im84eDJ0NDB5Y3MiLCJzdWIiOiI2NGJkMzY5N2VjM2YxZjAyYzJjN2I1MzEiLCJyb2xlIjoibWVtYmVyIiwiaWF0IjoxNzI2MDUwNDA2fQ.-E9gHEZ0nJy1Gdg3mhWNi_UjRZUJfjxrSA2yQWUM0V4`,
              },
            }
          );
          const ndfData = await ndfResponse.json();
          setNDF(
            ndfData.statusCode === 404 ? { status: "not found" } : ndfData
          );

          // Fetch Compte Resultat data
          const compteResultatResponse = await fetch(
            `https://www.cooptalite.fr/api/compteresultat/user/64b6f878dae63b5bed25123b/2025-04`,
            {
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6Im84eDJ0NDB5Y3MiLCJzdWIiOiI2NGJkMzY5N2VjM2YxZjAyYzJjN2I1MzEiLCJyb2xlIjoibWVtYmVyIiwiaWF0IjoxNzI2MDUwNDA2fQ.-E9gHEZ0nJy1Gdg3mhWNi_UjRZUJfjxrSA2yQWUM0V4`,
              },
            }
          );
          const compteResultatData = await compteResultatResponse.json();

          console.log("eeeeeeeeeeeeeee", compteResultatData);
          setCompteResultat(compteResultatData);

          setLoading(false);
        } catch (error) {
          console.error("Error fetching data:", error);
          setLoading(false);
        }
      })();
    }
  }, [userData]);

  const chartConfig = {
    backgroundColor: Colors.white,
    backgroundGradientFrom: Colors.white,
    backgroundGradientTo: Colors.white,
    decimalPlaces: 2,
    color: (opacity = 1) => `rgba(0, 170, 168, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: Colors.primary,
    },
  };

  const renderCharts = () => {
    if (!compteResultat) return null;

    const barChartData = {
      labels: ["Income", "Expenses", "Net"],
      datasets: [
        {
          data: [
            parseFloat(compteResultat.totalFact),
            Number(compteResultat.cout.coutglobal),
            parseFloat(compteResultat.SoldeCA),
          ],
        },
      ],
    };

    const pieChartData = [
      {
        name: "Salaire Brut",
        amount: Number(compteResultat.salaireBrut),
        color: Colors.primary,
        legendFontColor: Colors.text,
        legendFontSize: 12,
      },
      {
        name: "Charges",
        amount:
          Number(compteResultat.cout.chargesalariale) +
          Number(compteResultat.cout.chargepatronale),
        color: Colors.danger,
        legendFontColor: Colors.text,
        legendFontSize: 12,
      },
      {
        name: "Frais Pro",
        amount: Number(compteResultat.fraispro),
        color: Colors.warning,
        legendFontColor: Colors.text,
        legendFontSize: 12,
      },
      {
        name: "Net",
        amount: Number(compteResultat.salaireNet),
        color: Colors.success,
        legendFontColor: Colors.text,
        legendFontSize: 12,
      },
    ];

    return (
      <View style={styles.chartsContainer}>
        <Text style={styles.chartTitle}>Financial Overview</Text>
        <BarChart
          data={barChartData}
          width={Dimensions.get("window").width - Spacing * 4}
          height={220}
          yAxisLabel="€"
          yAxisSuffix=""
          chartConfig={chartConfig}
          verticalLabelRotation={30}
          style={styles.chart}
        />

        <Text style={styles.chartTitle}>Salary Breakdown</Text>
        <PieChart
          data={pieChartData}
          width={Dimensions.get("window").width - Spacing * 4}
          height={200}
          chartConfig={chartConfig}
          accessor={"amount"}
          backgroundColor={"transparent"}
          paddingLeft={"15"}
          center={[10, 10]}
          absolute
          style={styles.chart}
        />
      </View>
    );
  };

  const renderInfoCard = (
    title: string,
    items: { label: string; value: string | number; color?: string }[]
  ) => (
    <Card style={styles.card}>
      <Card.Content>
        <TextPaper variant="titleLarge" style={styles.cardTitle}>
          {title}
        </TextPaper>
        {items.map((item, index) => (
          <TextPaper key={index} variant="labelMedium">
            {item.label}:{" "}
            <TextPaper
              variant="bodyMedium"
              style={{ color: item.color || Colors.black, fontWeight: "bold" }}
            >
              {typeof item.value === "number" ? toEuro(item.value) : item.value}
            </TextPaper>
          </TextPaper>
        ))}
      </Card.Content>
    </Card>
  );

  if (Loading) {
    return (
      <View style={styles.loadingScreen}>
        <View style={styles.dotsWrapper}>
          <LoadingDots colors={["#00aaa8", "#008987", "#006e6d", "#005957"]} />
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigate("Profile")}>
            <View style={styles.profileContainer}>
              <Avatar.Image
                size={55}
                style={{ backgroundColor: Colors.primary }}
                source={[{ uri: avatar }]}
              />
              <Text style={styles.profileName}>
                Hi, {userData?.profileData?.header?.username} !
              </Text>
            </View>
          </TouchableOpacity>
          <NotificationDropDown />
        </View>

        <TextPaper variant="headlineMedium" style={styles.pageTitle}>
          My Compte Resultat
        </TextPaper>

        {renderCharts()}

        {/* Compte Resultat Card */}
        {compteResultat &&
          renderInfoCard("Compte Resultat", [
            { label: "Month", value: compteResultat?.month },
            {
              label: "Salaire Brut",
              value: parseFloat(compteResultat.salaireBrut),
            },
            {
              label: "Charges Salariales",
              value: compteResultat.cout?.chargesalariale,
            },
            {
              label: "Charges Patronales",
              value: compteResultat?.cout?.chargepatronale,
            },
            {
              label: "Salaire Net",
              value: parseFloat(compteResultat.salaireNet),
            },
            { label: "Net à Payer", value: compteResultat?.cout?.netpayer },
            {
              label: "Frais Professionnels",
              value: parseFloat(compteResultat.fraispro),
            },
            {
              label: "Nombre de jours travaillés",
              value: compteResultat?.cout?.nbjourtravailler,
            },
            { label: "TJM", value: compteResultat?.cout?.tjm },
            {
              label: "Total facturé",
              value: parseFloat(compteResultat.totalFact),
            },
            { label: "Solde CA", value: parseFloat(compteResultat.SoldeCA) },
          ])}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingLeft: Spacing,
    paddingRight: Spacing,
  },
  scrollView: {
    padding: Spacing,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing * 3,
    marginTop: Platform.OS !== "ios" ? Spacing * 4 : 0,
  },
  profileContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileName: {
    fontFamily: Font["poppins-semiBold"],
    fontSize: Spacing * 2,
    color: Colors.text,
    marginLeft: Spacing,
  },
  pageTitle: {
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: Spacing * 3,
  },
  card: {
    marginBottom: Spacing,
    backgroundColor: Colors.white,
    borderRadius: Spacing,
    borderColor: Colors.gray_200,
    borderWidth: 2,
    shadowColor: "rgba(1, 0, 0, 0.1)",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.25,
    shadowRadius: Spacing,
    elevation: 5,
    marginTop: Spacing,
    padding: Spacing,
    minWidth: "100%",
  },
  cardTitle: {
    textAlign: "center",
    marginBottom: Spacing,
    fontWeight: "bold",
  },
  notFoundText: {
    color: Colors.danger,
    fontWeight: "900",
    textAlign: "center",
    marginVertical: Spacing * 2,
  },
  loadingScreen: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  dotsWrapper: {
    width: 100,
  },
  chartsContainer: {
    marginBottom: Spacing * 2,
  },
  chartTitle: {
    fontSize: Spacing * 1.8,
    fontWeight: "bold",
    marginBottom: Spacing,
    color: Colors.text,
    textAlign: "center",
  },
  chart: {
    marginVertical: Spacing,
    borderRadius: Spacing,
  },
});

export default ComptRes;
