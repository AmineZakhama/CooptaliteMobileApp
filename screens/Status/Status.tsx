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
import { Avatar, Button, Card, IconButton, Text as TextPaper } from "react-native-paper";
import Icon, { Icons } from "../../components/Icons";
import moment from "moment";
import { toEuro } from "../../constants/Others";

type Props = NativeStackScreenProps<RootStackParamList, "Status">;

const Status: React.FC<Props> = ({ navigation: { navigate }, ...props }) => {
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

  useEffect(() => {
    if (!isEmpty(userData)) {
      (async () => {
        await fetch(`https://www.cooptalite.fr:8443/api/cra/byMonth/${userData._id}/${moment().format("YYYY-MM")}`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6Im84eDJ0NDB5Y3MiLCJzdWIiOiI2NGJkMzY5N2VjM2YxZjAyYzJjN2I1MzEiLCJyb2xlIjoibWVtYmVyIiwiaWF0IjoxNzI2MDUwNDA2fQ.-E9gHEZ0nJy1Gdg3mhWNi_UjRZUJfjxrSA2yQWUM0V4`,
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
        await fetch(`https://www.cooptalite.fr:8443/api/NoteFrais/user/latest/${userData._id}`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6Im84eDJ0NDB5Y3MiLCJzdWIiOiI2NGJkMzY5N2VjM2YxZjAyYzJjN2I1MzEiLCJyb2xlIjoibWVtYmVyIiwiaWF0IjoxNzI2MDUwNDA2fQ.-E9gHEZ0nJy1Gdg3mhWNi_UjRZUJfjxrSA2yQWUM0V4`,
          },
        })
          .then((response) => response.json())
          .then((res) => {
            if (res.statusCode === 404) {
              setNDF({ status: "not found" });
            } else setNDF(res);
          });
        setLoading(false);
      })();
    }
  }, [userData]);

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
            My status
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
                    CRA status:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color:
                          CRA.status === "init"
                            ? Colors.lightPrimary
                            : CRA.status === "rejected"
                            ? Colors.lightDanger
                            : CRA.status === "waitingtoactivate"
                            ? Colors.info
                            : Colors.success,
                        fontWeight: "bold",
                      }}
                    >
                      {CRA.status}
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
                NDF
              </TextPaper>
              {NDF?.status !== "not found" ? (
                <>
                  <TextPaper variant="labelMedium">
                    NDF month:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {NDF.month}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    NDF type:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {NDF.type}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    NDF status:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color:
                          NDF.status === "validated"
                            ? Colors.success
                            : NDF.status === "verified"
                            ? Colors.info
                            : NDF.status === "pending"
                            ? Colors.warning
                            : Colors.danger,
                        fontWeight: "bold",
                      }}
                    >
                      {NDF.status}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    NDF reqDate:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {NDF.reqDate}
                    </TextPaper>
                  </TextPaper>
                  {NDF.status === "rejected" && (
                    <TextPaper variant="labelMedium">
                      NDF rejectionReason:{" "}
                      <TextPaper
                        variant="bodyMedium"
                        style={{
                          color: Colors.danger,
                          fontWeight: "bold",
                        }}
                      >
                        {NDF.rejectionReason}
                      </TextPaper>
                    </TextPaper>
                  )}
                  <TextPaper variant="labelMedium">
                    NDF amount:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {toEuro(NDF.amount)}
                    </TextPaper>
                  </TextPaper>
                  <TextPaper variant="labelMedium">
                    NDF commentaire:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {NDF.commentaire}
                    </TextPaper>
                  </TextPaper>

                  <TextPaper variant="labelMedium">
                    NDF description:{" "}
                    <TextPaper
                      variant="bodyMedium"
                      style={{
                        color: Colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      {NDF.description}
                    </TextPaper>
                  </TextPaper>
                </>
              ) : (
                <TextPaper variant="bodyLarge" style={{ color: Colors.danger, fontWeight: "900", textAlign: "center" }}>
                  NDF not found
                </TextPaper>
              )}
            </Card.Content>

            {/* <Card.Actions>
              <Button>Cancel</Button>
              <Button>Ok</Button>
            </Card.Actions> */}
          </Card>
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

export default Status;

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
