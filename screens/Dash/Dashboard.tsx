import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  ImageStyle,
  Image,
  Platform,
} from "react-native";

import React, { useEffect, useRef, useState } from "react";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import Spacing from "../../constants/Spacing";
import Colors from "../../constants/Colors";
import Font from "../../constants/Font";
import * as SecureStore from "expo-secure-store";
import _, { isEmpty, isNil } from "lodash";
import { LineChart, PieChart } from "react-native-chart-kit";
import moment from "moment";
import { useIsFocused } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";
import { Avatar, Badge, IconButton, List, Portal, Modal } from "react-native-paper";
import NotificationDropDown from "../../components/NotificationDropDown";
import { Text as TextUI } from "react-native-paper";
import LoadingDots from "react-native-loading-dots";

const IMAGE_WITH = Dimensions.get("window").width - 250;
const IMAGE_HEIGHT = 250;

const Dash: React.FC<any> = ({ navigation: { navigate } }) => {
  const screenWidth = Dimensions.get("window").width;
  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    color: (opacity = 1) => `rgba(	00, 00, 00, ${opacity})`,
  };
  const chartConfig2 = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    color: (opacity = 1) => Colors.DarkCooptalite,
  };

  const chartConfig3 = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    color: (opacity = 1) => Colors.DarkCooptalite,
  };

  const [userData, setuserData] = useState<any>();
  const [compteRendu, setcompteRendu] = useState<Array<any>>([]);
  const [KPICOOptation, setKPICOOptation] = useState<any>({});
  const [scoreKPI, setscoreKPI] = useState<any>({});
  const [leaderBoard, setleaderBoard] = useState<any>([]);
  const [chartData, setchartData] = useState<any>(
    _.times(12, (n) => {
      const month = moment().month(n).format("YYYY-MM");
      return {
        x: month,
        y: 0,
      };
    })
  );
  const [avatar, setavatar] = useState<string>("");

  const [chartData2, setchartData2] = useState<any>(
    _.times(12, (n) => {
      const month = moment().month(n).format("YYYY-MM");
      return {
        x: month,
        y: 0,
      };
    })
  );
  const isFocused = useIsFocused();
  const viewRef = useRef<any>(null);

  // const animate = () => {
  //   viewRef.current.fadeIn(1000);
  // };

  useEffect(() => {
    (async () => {
      const userData = await SecureStore.getItemAsync("user");
      if (userData) {
        setavatar(`https://www.cooptalite.fr:8443/upload/${JSON.parse(userData)?.profileData?.header?.avatar}`);
        setuserData(JSON.parse(userData));

        await fetch(`https://www.cooptalite.fr:8443/api/user/leadBord`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${JSON.parse(userData)?.token}`,
          },
        })
          .then((response) => response.json())
          .then((res) => {
            setleaderBoard(res);
          });
      }
    })();
  }, [isFocused]);
  // useEffect(() => {
  //   animate();
  // }, [isFocused]);
  useEffect(() => {
    if (!isEmpty(userData)) {
      (async () => {
        if (userData.profileData.role === "admin" || userData.profileData.role === "superadmin") {
          await fetch(`https://www.cooptalite.fr:8443/api/cooptation`, {
            method: "GET",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${userData?.token}`,
            },
          })
            .then((response) => response.json())
            .then((data) => {
              const total = data.length;

              const totalaccepted = data?.filter((obj: any) => obj.status === "accepted")?.length;

              const totalinprogress = data?.filter((obj: any) => obj.status === "inprogress")?.length;

              const totalsend = data?.filter((obj: any) => obj.status === "send")?.length;
              const totalrejected = data?.filter((obj: any) => obj.status === "rejected")?.length;
              setKPICOOptation({
                acceptedNB: totalaccepted,
                inprogressNB: totalinprogress,
                sendNB: totalsend,
                rejectedNB: totalrejected,
              });
            });
          await fetch(`https://www.cooptalite.fr:8443/api/compteresultat`, {
            method: "GET",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${userData?.token}`,
            },
          })
            .then((response) => response.json())
            .then((data) => {
              setcompteRendu(data);
            });
        } else {
          await fetch(`https://www.cooptalite.fr:8443/api/cooptation/mycooptaion/${userData._id}`, {
            method: "GET",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${userData?.token}`,
            },
          })
            .then((response) => response.json())
            .then((data) => {
              const total = data.length;

              const totalaccepted = data?.filter((obj: any) => obj.status === "accepted")?.length;

              const totalinprogress = data?.filter((obj: any) => obj.status === "inprogress")?.length;

              const totalsend = data?.filter((obj: any) => obj.status === "send")?.length;
              const totalrejected = data?.filter((obj: any) => obj.status === "rejected")?.length;
              setKPICOOptation({
                acceptedNB: totalaccepted,
                inprogressNB: totalinprogress,
                sendNB: totalsend,
                rejectedNB: totalrejected,
              });
            });
          await fetch(`https://www.cooptalite.fr:8443/api/compteresultat/statistic/user/${userData._id}`, {
            method: "GET",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${userData?.token}`,
            },
          })
            .then((response) => response.json())
            .then((data) => {
              setcompteRendu(data.filter((e: any) => moment(e.month).year() === moment().year()));
            });
        }
        await fetch(`https://www.cooptalite.fr:8443/api/user/${userData._id}`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${userData?.token}`,
          },
        })
          .then((response) => response.json())
          .then((data) => {
            setscoreKPI(data);
          });
      })();
    }
  }, [userData]);
  const renderData = () => {
    //Aggregate values by month

    chartData.map((e: any, i: number) => {
      const month = e.x;

      const content = compteRendu.find((d) => d.month === month);

      console.log("moment", moment().month());

      let oldvalue = 0;
      if (i > 0) {
        oldvalue = chartData[i - 1].y;
      }
      if (!isNil(content)) {
        chartData[i].y = oldvalue + Number(content?.totalFact);
      } else chartData[i].y = oldvalue;
    });

    chartData2.map((e: any, i: any) => {
      const month = e.x;

      const content = compteRendu.find((d) => d.month === month);

      let oldvalue = 0;
      if (i > 0) {
        oldvalue = chartData2[i - 1].y;
      }
      if (!isNil(content)) {
        chartData2[i].y = oldvalue + Number(content?.DESoldeCA);
      } else chartData2[i].y = oldvalue;
    });

    // // Convert chart data to required format
    // setdata(chartData.map((d) => Number(d.y.toFixed(2))));
    // setdata2(chartData2.map((d) => Number(d.y.toFixed(2))));
  };
  useEffect(() => {
    if (!isEmpty(compteRendu)) {
      renderData();
    }
  }, [compteRendu]);
  console.log(
    "chartData",
    chartData2.map((el: any) => el.y),
    chartData.map((el: any) => el.y)
  );

  const data = [
    {
      name: "rejected",
      population: KPICOOptation.rejectedNB ?? 0,
      color: "#FFA1A1",
      legendFontColor: Colors.darkText,
      legendFontSize: 15,
    },
    {
      name: "send",
      population: KPICOOptation.sendNB ?? 0,
      color: "#ffe700",
      legendFontColor: Colors.darkText,
      legendFontSize: 15,
    },
    {
      name: "inprogress",
      population: KPICOOptation.inprogressNB ?? 0,
      color: "#826bf8",
      legendFontColor: Colors.darkText,
      legendFontSize: 15,
    },
    {
      name: "accepted",
      population: KPICOOptation.acceptedNB ?? 0,
      color: "#00d4bd",
      legendFontColor: Colors.darkText,
      legendFontSize: 15,
    },
  ];

  const dataLine = {
    labels: !isEmpty(chartData) ? chartData.map((el: any) => el.x) : [],
    datasets: [
      {
        data: !isEmpty(chartData) ? chartData.map((el: any) => el.y) : [],
        color: (opacity = 1) => Colors.DarkCooptalite, // optional
        strokeWidth: 2, // optional
      },
    ],
    // legend: ["Rainy Days"], // optional
  };
  const dataLine2 = {
    labels: !isEmpty(chartData2) ? chartData2.map((el: any) => el.x) : [],
    datasets: [
      {
        data: !isEmpty(chartData2) ? chartData2.map((el: any) => el.y) : [],
        color: (opacity = 1) => Colors.DarkCooptalite, // optional
        strokeWidth: 2, // optional
      },
    ],
    // legend: ["Rainy Days"], // optional
  };
  console.log("testttttttt", dataLine2);

  return (
    // <Animatable.View ref={viewRef}>
    !isEmpty(scoreKPI) && !isEmpty(compteRendu) ? (
      <SafeAreaView style={{ alignItems: "center", paddingLeft: Spacing, paddingRight: Spacing }}>
        {/* <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: Spacing * 2,
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            padding: Spacing / 2,
          }}
        >
          <Ionicons
            name="arrow-back-outline"
            size={Spacing * 3}
            color={Colors.text}
          />
        </TouchableOpacity>
      </View> */}

        <ScrollView>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              margin: Spacing * 2,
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
          {leaderBoard && leaderBoard.length === 3 && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: Spacing * 2,
              }}
            >
              <View
                style={{
                  flexDirection: "column",
                  alignItems: "center",
                  borderRadius: Spacing,
                  margin: Spacing / 2,
                }}
              >
                <Avatar.Image
                  size={28}
                  style={{ backgroundColor: Colors.primary }}
                  source={[
                    {
                      uri: `https://www.cooptalite.fr:8443/upload/${leaderBoard[1].user?.profileData?.header?.avatar}`,
                    },
                  ]}
                />

                <Text
                  style={{
                    fontFamily: Font["poppins-regular"],
                    fontSize: Spacing * 1.2,
                    color: Colors.text,
                    marginLeft: Spacing,
                    marginBottom: Spacing,
                    maxWidth: (screenWidth - 50) / 3,
                    overflow: "hidden",
                    textAlign: "center",
                  }}
                >
                  {leaderBoard[1]?.user?.profileData?.header?.username}
                </Text>
                <FontAwesome5 name="trophy" size={24} color={Colors.silver} />
              </View>
              <View
                style={{
                  flexDirection: "column",
                  alignItems: "center",
                  borderRadius: Spacing,
                  margin: Spacing / 2,
                }}
              >
                <Avatar.Image
                  size={40}
                  style={{ backgroundColor: Colors.primary }}
                  source={[
                    {
                      uri: `https://www.cooptalite.fr:8443/upload/${leaderBoard[0].user?.profileData?.header?.avatar}`,
                    },
                  ]}
                />

                <Text
                  style={{
                    fontFamily: Font["poppins-semiBold"],
                    fontSize: Spacing * 1.5,
                    color: Colors.text,
                    marginLeft: Spacing,
                    marginBottom: Spacing,
                    maxWidth: screenWidth / 3,
                    overflow: "hidden",
                    textAlign: "center",
                  }}
                >
                  {leaderBoard[0]?.user?.profileData?.header?.username}
                </Text>
                <FontAwesome5 name="trophy" size={34} color={Colors.gold} />
              </View>
              <View
                style={{
                  flexDirection: "column",
                  alignItems: "center",
                  borderRadius: Spacing,
                  margin: Spacing / 2,
                }}
              >
                <Avatar.Image
                  size={28}
                  style={{ backgroundColor: Colors.primary }}
                  source={[
                    {
                      uri: `https://www.cooptalite.fr:8443/upload/${leaderBoard[2].user?.profileData?.header?.avatar}`,
                    },
                  ]}
                />

                <Text
                  style={{
                    fontFamily: Font["poppins-regular"],
                    fontSize: Spacing * 1.2,
                    color: Colors.text,
                    marginLeft: Spacing,
                    marginBottom: Spacing,
                    maxWidth: (screenWidth - 50) / 3,
                    overflow: "hidden",
                    textAlign: "center",
                  }}
                >
                  {leaderBoard[2]?.user?.profileData?.header?.username}
                </Text>
                <FontAwesome5 name="trophy" size={24} color={Colors.bronze} />
              </View>
            </View>
          )}

          <View
            style={{
              paddingHorizontal: Spacing * 2,
              backgroundColor: Colors.primary,
              width: screenWidth - 20,
              borderRadius: Spacing,
              marginBottom: Spacing * 2,
              alignSelf: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                paddingVertical: Spacing,
              }}
            >
              <Image
                source={require("../../assets/images/decore-left.png")}
                style={
                  {
                    width: IMAGE_WITH - 20,
                    position: "absolute",
                    top: 10,
                    right: 200,
                    left: -20,
                  } as ImageStyle
                }
              />
              <Image
                style={
                  {
                    width: IMAGE_WITH - 20,
                    position: "absolute",
                    top: 10,
                    right: 0,
                    left: IMAGE_WITH + 100,
                  } as ImageStyle
                }
                source={require("../../assets/images/decore-right.png")}
              />
              <TouchableOpacity
                style={[
                  {
                    backgroundColor: Colors.primary,
                    position: "absolute",
                    top: 50,
                    width: Spacing * 6,
                    height: Spacing * 6,
                    right: screenWidth / 2 - 50,
                    borderRadius: 50,
                    shadowColor: Colors.darkText,
                    shadowOpacity: 0.7,
                    alignItems: "center",
                    justifyContent: "center",
                  },
                ]}
              >
                <MaterialCommunityIcons name="medal" size={Spacing * 4} color={Colors.white} />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: Spacing * 2,
                  fontFamily: Font["poppins-bold"],
                  color: Colors.white,
                }}
              >
                Congratulations {userData?.profileData?.header.username}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingVertical: Spacing,
                marginTop: 60,
              }}
            >
              <Text>
                <Text
                  style={{
                    fontSize: Spacing * 1.7,
                    fontFamily: Font["poppins-regular"],
                    color: Colors.white,
                  }}
                >
                  You have done{" "}
                </Text>
                <Text
                  style={{
                    fontSize: Spacing * 2.5,
                    fontFamily: Font["poppins-bold"],
                    color: Colors.white,
                  }}
                >
                  {scoreKPI?.score}{" "}
                </Text>
                <Text
                  style={{
                    fontSize: Spacing * 1.7,
                    fontFamily: Font["poppins-regular"],
                    color: Colors.white,
                  }}
                >
                  as a score until today, Check your cooptation and coopt more !!.
                </Text>
              </Text>
            </View>
          </View>
          <View
            style={{
              paddingHorizontal: Spacing * 2,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingVertical: Spacing,
              }}
            >
              <Text
                style={{
                  fontSize: Spacing * 2,
                  fontFamily: Font["poppins-bold"],
                  color: Colors.text,
                }}
              >
                User Cooptation Evolution
              </Text>
            </View>
          </View>

          <PieChart
            data={data}
            width={screenWidth}
            height={220}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            absolute
          />
          <View
            style={{
              paddingHorizontal: Spacing * 2,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingVertical: Spacing,
              }}
            >
              <Text
                style={{
                  fontSize: Spacing * 2,
                  fontFamily: Font["poppins-bold"],
                  color: Colors.text,
                }}
              >
                Analytics total reserve{" "}
              </Text>
            </View>
          </View>

          <LineChart
            data={dataLine}
            width={screenWidth - 20}
            height={256}
            verticalLabelRotation={30}
            chartConfig={chartConfig2}
            bezier
            style={{ marginBottom: Spacing * 4, padding: Spacing }}
          />
          {/* <View
            style={{
              paddingHorizontal: Spacing * 2,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingVertical: Spacing,
              }}
            >
              <Text
                style={{
                  fontSize: Spacing * 2,
                  fontFamily: Font["poppins-bold"],
                  color: Colors.text,
                }}
              >
                Analytics total CA{" "}
              </Text>
            </View>
          </View> */}

          {/* <LineChart
            data={dataLine2}
            width={screenWidth - 20}
            height={256}
            verticalLabelRotation={30}
            chartConfig={chartConfig3}
            bezier
            style={{ marginBottom: Spacing * 8, padding: Spacing }}
          /> */}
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

export default Dash;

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
