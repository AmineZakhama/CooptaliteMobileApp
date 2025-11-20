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
  Linking,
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
import { Avatar, Button, Card, IconButton, Text as TextPaper } from "react-native-paper";
import Icon, { Icons } from "../../components/Icons";
import moment from "moment";
import { toEuro } from "../../constants/Others";
import Holidays from "date-holidays";
import { useToast } from "react-native-toast-notifications";
const hd = new Holidays("FR"); //get holidays by country

type Props = NativeStackScreenProps<RootStackParamList, "Cra">;

const Cra: React.FC<Props> = ({ navigation: { navigate }, ...props }) => {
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
  const [totalnb, settotalnb] = useState<any>(0);
  const [FilteredData, setFilteredData] = useState<any>([]);

  const Height = Dimensions.get("window").height - Spacing;
  const Width = Dimensions.get("window").width - Spacing;
  const viewRef = useRef<any>(null);
  const isFocused = useIsFocused();

  // const animate = () => {
  //   viewRef.current.fadeIn(1000);
  // };

  useEffect(() => {
    (async () => {
      const userData = await SecureStore.getItemAsync("user");
      if (userData) {
        setavatar(`https://www.cooptalite.fr:8443/upload/${JSON.parse(userData)?.profileData?.header?.avatar}`);
        setuserData(JSON.parse(userData));
      }
    })();
  }, []);

  const getCRA = async () => {
    await fetch(`https://www.cooptalite.fr:8443/api/cra/byMonth/${userData?._id}/${moment().format("YYYY-MM")}`, {
      method: "GET",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${userData?.token}`,
      },
    })
      .then((response) => response.json())
      .then((res) => {
        if (res.statusCode === 404 || !res?.listOfActivity) {
          setCRA({ status: "not found" });
        } else {
          let totalnb = 0;
          const startOfMonth = moment().startOf("month").format("YYYY-MM-DD");
          const endOfMonth = moment()
            .month(moment().month() + 1)
            .startOf("month")
            .format("YYYY-MM-DD");
          res?.listOfActivity
            .filter(
              (ev) =>
                ev.extendedProps.categorie === "travail" &&
                !_.lowerCase(ev.extendedProps.activity).includes("astreinte") &&
                !_.lowerCase(ev.extendedProps.activity).includes("hno")
            )
            .filter(
              (ev) =>
                moment(ev.start, "YYYY-MM-DD").isSameOrAfter(startOfMonth) &&
                moment(ev.end, "YYYY-MM-DD").isSameOrBefore(endOfMonth)
            )
            .forEach((ev) => {
              const diffday = moment(ev.end, "YYYY-MM-DD").diff(moment(ev.start, "YYYY-MM-DD"), "days");
              if (diffday === 0) {
                totalnb = totalnb + Number(ev.extendedProps.nb);
              } else {
                totalnb += diffday * Number(ev.extendedProps.nb);
              }
            });

          settotalnb(totalnb);
          setCRA(res);
        }
      });

    setLoading(false);
  };
  useEffect(() => {
    if (!isEmpty(userData)) {
      getCRA();
    }
  }, [userData]);
  const daysInMonth = (month: any, date: any) => {
    const count = moment(date, "YYYY-MM").month(month).daysInMonth();
    const days = [];
    for (let i = 1; i < count + 1; i++) {
      days.push(moment(date, "YYYY-MM").month(month).date(i));
    }
    return days;
  };
  const toast = useToast();

  const handleFillCra = async () => {
    const month = userData?.previousCRA === true ? moment().subtract(1, "M") : moment();
    const modeleEvent = {
      title: "Prestation",
      start: "2023-05-03", //
      end: "2023-05-04", //
      display: "block",
      allDay: true,
      extendedProps: {
        activity: "Prestation",
        nb: "1",
        desc: "",
        categorie: "travail",
      },
    };
    const events: any = [];
    daysInMonth(month.month(), month.format("YYYY-MM")).forEach((day) => {
      if (!hd.isHoliday(day) && day.weekday() !== 0 && day.weekday() !== 6) {
        events.push({
          ...modeleEvent,
          start: day.format("YYYY-MM-DD"),
          end: day.add(1, "days").format("YYYY-MM-DD"),
        });
      }
    });

    const newList = events.map((el) => ({ ...el, id: _.uniqueId() }));

    let monthDate = month.format("YYYY-MM");

    await fetch(`https://www.cooptalite.fr:8443/api/cra`, {
      method: "POST",
      body: JSON.stringify({
        // status: cra.status,
        userId: userData?._id,
        date: monthDate,
        listOfActivity: newList,
      }),
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${userData?.token}`,
        userId: userData?._id,
      },
    })
      .then((response) => response.json())
      .then(async (res) => {
        getCRA();
        toast.show("done, your CRA filled 👌", {
          type: "success",
          placement: "top",
          duration: 4000,
          animationType: "slide-in", //zoom-in
        });
      });
  };

  // useEffect(() => {
  //   animate();
  // }, [isFocused]);

  return (
    // <Animatable.View ref={viewRef}>
    !Loading ? (
      <SafeAreaView
        style={{
          paddingLeft: Spacing,
          paddingRight: Spacing,
        }}
      >
        <ScrollView
          style={{
            padding: Spacing,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: Spacing * 3,
              marginTop: Platform.OS !== "ios" ? Spacing * 4 : 0,
            }}
          >
            <TouchableOpacity onPress={() => navigate("Profile")}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Avatar.Image size={55} style={{ backgroundColor: Colors.primary }} source={[{ uri: avatar }]} />
                <Text
                  style={{
                    fontFamily: Font["poppins-semiBold"],
                    fontSize: Spacing * 2,
                    color: Colors.text,
                    marginLeft: Spacing,
                  }}
                >
                  Hi, {userData?.profileData?.header?.username} !
                </Text>
              </View>
            </TouchableOpacity>
            <NotificationDropDown />
          </View>
          <TextPaper variant="headlineMedium" style={{ textAlign: "center", fontWeight: "bold", marginBottom: Spacing * 3 }}>
            Quick fill my CRA
          </TextPaper>

          <Card
            style={{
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
              maxHeight: Height,
              minWidth: "100%",
            }}
          >
            <Card.Content>
              <TextPaper variant="titleLarge" style={{ textAlign: "center", marginBottom: Spacing, fontWeight: "bold" }}>
                CRA
              </TextPaper>
              {CRA?.status !== "not found" ? (
                <>
                  <TextPaper variant="labelMedium">
                    CRA date:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {CRA.date}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    CRA Cra:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color:
                          CRA.Cra === "init"
                            ? Colors.lightPrimary
                            : CRA.Cra === "rejected"
                            ? Colors.lightDanger
                            : CRA.Cra === "waitingtoactivate"
                            ? Colors.info
                            : Colors.success,
                        fontWeight: "bold",
                      }}
                    >
                      {CRA.Cra}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    CRA requestedDate:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {CRA.requestedDate}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    CRA nb of worked days:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {totalnb} day
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    CRA addreservesupp:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {toEuro(CRA.addreservesupp)}
                    </TextPaper>
                  </TextPaper>

                  <TextPaper variant="labelMedium">
                    CRA usedamount:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {toEuro(CRA.usedamount)}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    CRA totalTickets:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {CRA.totalTickets}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    CRA descriptionCRA:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {CRA.descriptionCRA}
                    </TextPaper>
                  </TextPaper>
                </>
              ) : (
                <TextPaper variant="bodyLarge" style={{ color: Colors.danger, fontWeight: "900", textAlign: "center" }}>
                  CRA not found
                </TextPaper>
              )}
            </Card.Content>

            {/* <Card.Actions>
              <Button>Cancel</Button>
              <Button>Ok</Button>
            </Card.Actions> */}
          </Card>

          {CRA.status === "not found" ? (
            <Card
              style={{
                marginBottom: Spacing,
                backgroundColor: Colors.lightCooptalite,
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
                maxHeight: Height,
                minWidth: "100%",
              }}
            >
              <Card.Content>
                <TextPaper variant="bodyMedium" style={{ paddingTop: Spacing }}>
                  <Icon name="info" type={Icons.Feather} /> &nbsp; Cette action va remplire tous les jours du mois avec la status
                  travail
                </TextPaper>
              </Card.Content>

              <Card.Actions>
                <Button icon="check" mode="contained" onPress={() => handleFillCra()}>
                  fill my CRA
                </Button>
              </Card.Actions>
            </Card>
          ) : (
            <TextPaper variant="bodyLarge" style={{ color: Colors.danger, fontWeight: "900", textAlign: "center" }}>
              <Icon name="info" type={Icons.Feather} /> CRA Already exist, if you want to make changes please visit
              <TextPaper variant="titleMedium" onPress={() => Linking.openURL("https://www.cooptalite.fr")}>
                {" "}
                cooptalite.fr
              </TextPaper>
            </TextPaper>
          )}
        </ScrollView>
      </SafeAreaView>
    ) : (
      <View style={styles.loadingScreen}>
        <View style={styles.dotsWrapper}>
          <LoadingDots colors={["#00aaa8", "#008987", "#006e6d", "#005957"]} />
        </View>
      </View>
    )
    // </Animatable.View>
  );
};

export default Cra;

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  dotsWrapper: {
    width: 100,
  },
});
