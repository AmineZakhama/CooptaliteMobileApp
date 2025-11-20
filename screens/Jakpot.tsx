import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  Modal,
  Platform,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import Spacing from "../constants/Spacing";
import FontSize from "../constants/FontSize";
import Colors from "../constants/Colors";
import Font from "../constants/Font";
import {
  EvilIcons,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import AppTextInput from "../components/AppTextInput";
import * as SecureStore from "expo-secure-store";
import { useToast } from "react-native-toast-notifications";
import { Image } from "react-native-animatable";
import { isNil, isEmpty } from "lodash";
import moment from "moment";
import _ from "lodash";
import SelectDropdown from "react-native-select-dropdown";
import { Avatar } from "react-native-paper";
import NotificationDropDown from "../components/NotificationDropDown";
import LoadingDots from "react-native-loading-dots";

type Props = NativeStackScreenProps<RootStackParamList, "Jakpot">;

const Jakpot: React.FC<Props> = ({ navigation: { navigate } }) => {
  const Width = Dimensions.get("window").width;
  const Height = Dimensions.get("window").height;

  console.log("eeeee", Platform.OS);

  const [globalLoading, setglobalLoading] = useState<any>(true);
  const [show, setShow] = useState<any>(false);
  const [show2, setShow2] = useState<any>(false);
  const [focused, setFocused] = useState<boolean>(false);
  const [request, setrequest] = useState<boolean>(false);
  const [requestResult, setrequestResult] = useState<string>("");
  const [extract, setextract] = useState<string>("");

  const toast = useToast();
  const [data, setdata] = useState<any>({});
  const [user, setuser] = useState<any>({});
  const [UserDetails, setUserDetails] = useState<any>({});
  const [avatar, setavatar] = useState<string>("");

  const [monthValue, setmonthValue] = useState({
    value: String(moment().format("YYYY-MM")),
    label: String(moment().format("YYYY-MM")),
  });

  const [yearValue, setyearValue] = useState({
    value: moment().format("YYYY"),
    label: moment().format("YYYY"),
  });

  const [option, setoption] = useState(
    _.times(
      yearValue.value === moment().format("YYYY")
        ? moment().format("M")
        : ("12" as any),
      (n) => {
        return {
          value: moment().month(n).format("YYYY-MM"),
          label: moment().month(n).format("YYYY-MM"),
        };
      }
    )
  );

  const currentYear = Number(moment().format("YYYY"));
  const startYear = currentYear - 5;
  const years = [];
  _.times(6, (n) => {
    years.push({
      value: moment()
        .year(startYear + n)
        .format("YYYY"),
      label: moment()
        .year(startYear + n)
        .format("YYYY"),
    });
  });

  const getCagnotteByUserId = async (month: string) => {
    setglobalLoading(true);
    const resItem = await SecureStore.getItemAsync("user");
    const user = JSON.parse(resItem ?? "");

    await fetch(
      `https://www.cooptalite.fr:8443/api/cagnotte/${user._id}/${month}`,
      {
        method: "GET",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      }
    )
      .then((response) => response.json())
      .then((res) => {
        if ([500, 304, 404, 400].includes(res?.statusCode)) {
          toast.show("NO DATA FOUND ", {
            type: "danger",
            placement: "top",
            duration: 4000,
            animationType: "slide-in", //zoom-in
          });
          setdata({});
          setTimeout(() => {
            setglobalLoading(false);
          }, 100);
        } else {
          setdata(res);
          setTimeout(() => {
            setglobalLoading(false);
          }, 100);
        }
      });
  };

  const handleRequestPayment = async () => {
    setrequest(true);
    const resItem = await SecureStore.getItemAsync("user");
    const user = JSON.parse(resItem ?? "");

    const data = {
      payer: null,
      receiver: user?._id,
      paymentStatus: "pending",
      paymentDate: null,
      createdDate: moment().format("YYYY-MM-DD"),
      description: "",
      statusDate: moment().format("YYYY-MM-DD"),
      paymentAmount: extract,
      invoice: null,
      updatedBy: null,
    };

    await fetch(`https://www.cooptalite.fr:8443/api/payment`, {
      method: "POST",
      body: JSON.stringify({
        ...data,
      }),
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${user?.token}`,
      },
    })
      .then((response) => response.json())
      .then((res) => {
        if ([500, 304, 404, 400].includes(res?.statusCode)) {
          toast.show("Error", {
            type: "danger",
            placement: "top",
            duration: 4000,
            animationType: "slide-in", //zoom-in
          });
        } else {
          toast.show("Requested Amount", {
            type: "success",
            placement: "top",
            duration: 4000,
            animationType: "slide-in", //zoom-in
          });
          setrequest(false);
          setShow(false);
        }
      });
  };

  const handelgetUserDetails = (row: any) => {
    setShow2(!show2);
    setUserDetails(row);
  };

  useEffect(() => {
    (async () => {
      const userData = await SecureStore.getItemAsync("user");
      if (userData) {
        setavatar(
          `https://www.cooptalite.fr:8443/upload/${
            JSON.parse(userData)?.profileData?.header?.avatar
          }`
        );
        setuser(JSON.parse(userData));
      }
    })();
    getCagnotteByUserId(monthValue.value);
  }, []);

  const handleMonthChange = (e: any) => {
    getCagnotteByUserId(e.value);
    setmonthValue(e);
  };

  return (
    <>
      {!globalLoading ? (
        <SafeAreaView
          style={{
            paddingLeft: Spacing,
            paddingRight: Spacing,
          }}
        >
          <View
            style={{
              marginBottom: Spacing,
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: Platform.OS === "android" ? Spacing * 8 : 0,
              }}
            >
              <TouchableOpacity onPress={() => navigate("Profile")}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Avatar.Image
                    size={55}
                    style={{ backgroundColor: Colors.primary }}
                    source={[{ uri: avatar }]}
                  />
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      fontSize: Spacing * 2,
                      color: Colors.text,
                      marginLeft: Spacing,
                    }}
                  >
                    Hi, {user?.profileData?.header?.username} !
                  </Text>
                </View>
              </TouchableOpacity>
              <NotificationDropDown />
            </View>
          </View>

          <View
            style={{
              backgroundColor: Colors.white,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                backgroundColor: Colors.primary,
                borderRadius: Spacing * 1.5,
                borderColor: Colors.primary,
                shadowColor: "#000",
                shadowOffset: {
                  width: 0,
                  height: 3,
                },
                shadowOpacity: 0.15,
                shadowRadius: 4,
                elevation: 7,
                //marginTop: Spacing * 3,
                marginBottom: Spacing * 1.5,
                padding: Spacing,
                paddingHorizontal: Spacing,
                paddingVertical: Spacing,
                width: "80%",
                maxHeight: 200,
              }}
            >
              <Text
                style={{
                  fontFamily: Font["poppins-regular"],
                  color: Colors.white,
                  textAlign: "center",
                  fontSize: Spacing * 1.7,
                  paddingBottom: Spacing,
                  paddingTop: Spacing,
                }}
              >
                Balance
              </Text>

              <Text
                style={{
                  fontFamily: Font["poppins-bold"],
                  color: Colors.white,
                  textAlign: "center",
                  fontSize: Spacing * 2.5,
                  paddingBottom: Spacing,
                }}
              >
                {`${Number(data?.remaining ?? 0)} €`}
              </Text>

              <Text
                style={{
                  fontFamily: Font["poppins-regular"],
                  color: Colors.white,
                  textAlign: "center",
                  fontSize: Spacing * 1.5,
                  paddingBottom: Spacing,
                }}
              >
                Extracted
              </Text>

              <Text
                style={{
                  fontFamily: Font["poppins-bold"],
                  color: Colors.white,
                  textAlign: "center",
                  fontSize: Spacing * 1.5,
                  paddingBottom: Spacing,
                }}
              >
                - {`${Number(data?.extracted ?? 0)} €`}
              </Text>
            </View>
          </View>

          <ScrollView>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: Spacing * 2,
              }}
            >
              <Text
                style={{
                  fontFamily: Font["poppins-semiBold"],
                  color: Colors.text,
                  textAlign: "left",
                  fontSize: Spacing * 2.3,
                  paddingLeft: Spacing * 3,
                }}
              >
                List Of User
              </Text>

              <TouchableOpacity
                onPress={() =>
                  Number(data?.remaining) > 0 &&
                  data?.paymentStatus !== "pending" &&
                  monthValue.value === moment().format("YYYY-MM")
                    ? setShow(true)
                    : alert("No Money No Honey 🤷‍♂️")
                }
              >
                <Text
                  style={{
                    fontFamily: Font["poppins-regular"],
                    color: Colors.gray_100,
                    textAlign: "left",
                    fontSize: Spacing * 1.5,
                    paddingRight: Spacing * 2,
                  }}
                >
                  Extract{" "}
                  <EvilIcons
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray_100,
                      textAlign: "left",
                      fontSize: Spacing * 1.5,
                      paddingRight: Spacing * 2,
                    }}
                    name="credit-card"
                  />
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
              }}
            >
              <ScrollView>
                {/* Start Loop List Users */}
                {!isNil(data?.list)
                  ? data?.list.map((row: any, index: any) => {
                      return (
                        <TouchableOpacity
                          onPress={() => handelgetUserDetails(row)}
                          key={row._id}
                        >
                          <View
                            style={{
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
                              marginBottom: Spacing * 1.5,
                              padding: Spacing,
                              maxHeight: Height,
                              minWidth: "100%",
                            }}
                          >
                            <View
                              style={{
                                maxWidth: "100%",
                              }}
                            >
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                  justifyContent: "space-around",
                                  marginBottom: Spacing / 5,
                                  marginTop: Spacing * 1,
                                }}
                              >
                                <Image
                                  key={1}
                                  source={[
                                    {
                                      uri: "https://e7.pngegg.com/pngimages/84/165/png-clipart-united-states-avatar-organization-information-user-avatar-service-computer-wallpaper.png",
                                    },
                                  ]}
                                  style={
                                    {
                                      width: Spacing * 6,
                                      height: Spacing * 6,
                                      borderRadius: 50,
                                    } as any
                                  }
                                />

                                <Text
                                  style={{
                                    fontFamily: Font["poppins-semiBold"],
                                    fontSize: Spacing * 1.2,
                                    color: Colors.gray,
                                    textAlign: "left",
                                  }}
                                >
                                  {row?.user?.profileData?.header?.username}
                                </Text>

                                <Text
                                  style={{
                                    fontFamily: Font["poppins-semiBold"],
                                    fontSize: Spacing * 1,
                                    color: Colors.darkText,
                                    textAlign: "left",
                                  }}
                                >
                                  {row?.craStatus}
                                </Text>

                                {/* <MaterialCommunityIcons
                                  style={{
                                    textAlign: "center",
                                    paddingRight: Spacing - 3,
                                    paddingLeft: Spacing - 3,
                                  }}
                                  size={Spacing * 4}
                                  color={Colors.gray}
                                  name="account-cash-outline"
                                /> */}

                                <Text
                                  style={{
                                    fontFamily: Font["poppins-semiBold"],
                                    fontSize: Spacing * 1,
                                    color: Colors.primary,
                                    textAlign: "left",
                                  }}
                                >
                                  {row?.totalGainAmount} €
                                </Text>
                              </View>
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    })
                  : null}

                {/* End Loop List Users */}
              </ScrollView>
            </View>

            <View
              style={{
                paddingBottom: Spacing,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: Spacing * 2,
                }}
              >
                <Text
                  style={{
                    fontFamily: Font["poppins-semiBold"],
                    color: Colors.text,
                    textAlign: "left",
                    fontSize: Spacing * 2.3,
                    paddingLeft: Spacing * 3,
                  }}
                >
                  Primes
                </Text>

                <Text
                  style={{
                    fontFamily: Font["poppins-regular"],
                    color: Colors.gray_100,
                    textAlign: "left",
                    fontSize: Spacing * 1.5,
                    paddingRight: Spacing * 2,
                  }}
                >
                  {monthValue.value}
                </Text>
              </View>

              <ScrollView
                style={{
                  maxHeight: Height <= 670 ? Spacing * 5 : Spacing * 25,
                }}
              >
                <View
                  style={{
                    flexDirection: "column",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    marginTop: Spacing,
                  }}
                >
                  {!isNil(data?.primeList)
                    ? data?.primeList.map((prime: any, i: number) => {
                        return (
                          <View
                            key={i}
                            style={{
                              flexDirection: "row",
                              flexWrap: "wrap",
                              alignItems: "center",
                              paddingLeft: Spacing * 4,
                            }}
                          >
                            <Ionicons
                              style={{
                                marginTop: Spacing * 1.5,
                              }}
                              name="arrow-down-circle-outline"
                              size={Spacing * 3}
                              color={Colors.success}
                            />

                            <Text
                              style={{
                                fontFamily: Font["poppins-semiBold"],
                                color: Colors.text,
                                textAlign: "left",
                                fontSize: Spacing * 1.5,
                                paddingLeft: Spacing * 3,
                              }}
                            >
                              Prime
                            </Text>

                            <Text
                              style={{
                                fontFamily: Font["poppins-semiBold"],
                                color: Colors.gray_100,
                                textAlign: "left",
                                fontSize: Spacing * 1.5,
                                paddingLeft: Spacing * 5,
                              }}
                            >
                              {monthValue.value}
                            </Text>

                            <View
                              style={{
                                flexDirection: "row",
                                flexWrap: "wrap",
                                alignItems: "flex-end",
                                paddingLeft: Spacing * 4,
                              }}
                            >
                              <Text
                                style={{
                                  fontFamily: Font["poppins-semiBold"],
                                  color: Colors.success,
                                  textAlign: "left",
                                  fontSize: Spacing * 1.7,
                                }}
                              >
                                + {prime.prime} €
                              </Text>
                            </View>
                          </View>
                        );
                      })
                    : null}
                </View>
              </ScrollView>
            </View>
          </ScrollView>
        </SafeAreaView>
      ) : (
        <View style={styles.loadingScreen}>
          <View style={styles.dotsWrapper}>
            <LoadingDots
              colors={["#00aaa8", "#008987", "#006e6d", "#005957"]}
            />
          </View>
        </View>
      )}

      <Modal visible={show} animationType="fade" transparent={true}>
        <SafeAreaView
          style={{
            backgroundColor: "rgba(194, 194, 194, 0.4)",
          }}
        >
          <View
            style={{
              marginBottom:
                Platform.OS === "ios"
                  ? Height < 700
                    ? Spacing * 18
                    : Spacing * 30
                  : Height < 700
                  ? Spacing * 18
                  : Spacing * 30,
            }}
          ></View>

          <View
            style={{
              backgroundColor: Colors.white,
              borderRadius: Spacing * 3,
              borderColor: Colors.gray_200,
              borderWidth: 2,
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 3,
              },
              shadowOpacity: 0.15,
              shadowRadius: 10,
              elevation: 7,
              minHeight: "100%",
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: Colors.lightCooptalite,
                borderRadius: 500,
                width: 30,
                height: 30,
                marginLeft: Spacing,
                marginTop: Spacing,
              }}
              onPress={() => {
                setShow(!show);
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  color: Colors.gray,
                  fontSize: Spacing * 1.5,
                  marginLeft: Spacing,
                  marginTop: Spacing / 2,
                }}
              >
                X
              </Text>
            </TouchableOpacity>

            <View
              style={{
                alignItems: "center",
                flexDirection: "column",
                justifyContent: "center",
                maxHeight: "100%",
                maxWidth: "100%",
              }}
            >
              {!request ? (
                <Text
                  style={{
                    fontFamily: Font["poppins-semiBold"],
                    color: Colors.primary,
                    textAlign: "center",
                    fontSize: Spacing * 2,
                    //paddingLeft: Spacing
                  }}
                >
                  Extraction
                </Text>
              ) : (
                <Text
                  style={{
                    fontFamily: Font["poppins-semiBold"],
                    color: Colors.primary,
                    textAlign: "center",
                    fontSize: Spacing * 2,
                    //paddingLeft: Spacing
                  }}
                >
                  Requesting ...{" "}
                  <ActivityIndicator
                    style={{
                      alignItems: "center",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                    size="small"
                    color={Colors.primary}
                  />
                </Text>
              )}

              <View>
                <TextInput
                  onFocus={() => setFocused(true)}
                  keyboardType="numeric"
                  onBlur={() => setFocused(false)}
                  placeholder="Requested Amount"
                  placeholderTextColor={Colors.darkText}
                  style={[
                    {
                      fontFamily: Font["poppins-regular"],
                      fontSize: FontSize.small,
                      textAlign: "center",
                      padding: Spacing * 2,
                      backgroundColor: Colors.lightPrimary,
                      borderRadius: Spacing,
                      marginVertical: Spacing * 2,
                      height: 70,
                      width: 300,
                    },
                    focused && {
                      borderWidth: 3,
                      borderColor: Colors.primary,
                      shadowOffset: { width: 4, height: Spacing },
                      shadowColor: Colors.primary,
                      shadowOpacity: 0.2,
                      shadowRadius: Spacing,
                    },
                  ]}
                  value={extract}
                  onChange={(val) => {
                    setextract(val.nativeEvent.text);
                  }}
                />
              </View>

              <TouchableOpacity
                style={{
                  backgroundColor: Colors.lightCooptalite,
                  borderRadius: Spacing,
                  marginLeft: Spacing,
                  marginTop: Spacing,
                }}
                onPress={handleRequestPayment}
              >
                <Text
                  style={{
                    fontFamily: Font["poppins-regular"],
                    color: Colors.primary,
                    textAlign: "center",
                    fontSize: Spacing * 1.5,
                    padding: Spacing,
                  }}
                >
                  Extract
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
      <Modal visible={show2} animationType="fade" transparent={true}>
        <SafeAreaView
          style={{
            backgroundColor: "rgba(194, 194, 194, 0.4)",
          }}
        >
          <View
            style={{
              marginBottom:
                Platform.OS === "ios"
                  ? Height < 700
                    ? Spacing * 20
                    : Spacing * 40
                  : Height < 700
                  ? Spacing * 20
                  : Spacing * 30,
            }}
          ></View>

          <View
            style={{
              backgroundColor: Colors.white,
              borderRadius: Spacing * 3,
              borderColor: Colors.gray_200,
              borderWidth: 2,
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 3,
              },
              shadowOpacity: 0.15,
              shadowRadius: 10,
              elevation: 7,
              minHeight: "100%",
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: Colors.lightCooptalite,
                borderRadius: 500,
                width: 30,
                height: 30,
                marginLeft: Spacing,
                marginTop: Spacing,
              }}
              onPress={() => {
                setShow2(!show2);
              }}
            >
              <Text
                style={{
                  textAlign: "left",
                  color: Colors.gray,
                  fontSize: Spacing * 1.5,
                  marginLeft: Spacing,
                  marginTop: Spacing / 2,
                }}
              >
                X
              </Text>
            </TouchableOpacity>

            <View
              style={{
                alignItems: "center",
                flexDirection: "column",
                justifyContent: "center",
                maxHeight: "100%",
                maxWidth: "100%",
              }}
            >
              <Text
                style={{
                  fontFamily: Font["poppins-bold"],
                  color: Colors.gray,
                  textAlign: "center",
                  fontSize: Spacing * 2,
                  //paddingLeft: Spacing
                }}
              >
                {UserDetails?.user?.profileData?.header?.username}
              </Text>
            </View>

            <ScrollView>
              <View
                style={{
                  alignItems: "flex-start",
                  flexDirection: "column",
                  justifyContent: "center",
                  paddingLeft: Spacing * 2,
                  marginTop: Spacing,
                  maxHeight: "100%",
                  maxWidth: "100%",
                }}
              >
                <View
                  style={{
                    alignItems: "flex-start",
                    flexDirection: "row",
                    justifyContent: "center",
                    paddingLeft: Spacing * 2,
                    marginTop: Spacing * 3,
                    maxHeight: "100%",
                    maxWidth: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      //paddingLeft: Spacing
                    }}
                  >
                    TJM :
                  </Text>

                  <Text
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      paddingLeft: Spacing,
                    }}
                  >
                    {UserDetails.TJM} €
                  </Text>
                </View>

                <View
                  style={{
                    alignItems: "flex-start",
                    flexDirection: "row",
                    justifyContent: "center",
                    paddingLeft: Spacing * 2,
                    marginTop: Spacing,
                    maxHeight: "100%",
                    maxWidth: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      //paddingLeft: Spacing
                    }}
                  >
                    CRA Status :
                  </Text>

                  <Text
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      paddingLeft: Spacing,
                    }}
                  >
                    {UserDetails.craStatus}
                  </Text>
                </View>

                <View
                  style={{
                    alignItems: "flex-start",
                    flexDirection: "row",
                    justifyContent: "center",
                    paddingLeft: Spacing * 2,
                    marginTop: Spacing,
                    maxHeight: "100%",
                    maxWidth: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      //paddingLeft: Spacing
                    }}
                  >
                    Type:
                  </Text>

                  <Text
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      paddingLeft: Spacing,
                    }}
                  >
                    {UserDetails.typeAllowed}
                  </Text>
                </View>

                <View
                  style={{
                    alignItems: "flex-start",
                    flexDirection: "row",
                    justifyContent: "center",
                    paddingLeft: Spacing * 2,
                    marginTop: Spacing,
                    maxHeight: "100%",
                    maxWidth: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      //paddingLeft: Spacing
                    }}
                  >
                    Prime :
                  </Text>

                  <Text
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      paddingLeft: Spacing,
                    }}
                  >
                    {UserDetails.prime}
                  </Text>
                </View>

                <View
                  style={{
                    alignItems: "flex-start",
                    flexDirection: "row",
                    justifyContent: "center",
                    paddingLeft: Spacing * 2,
                    marginTop: Spacing,
                    maxHeight: "100%",
                    maxWidth: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      //paddingLeft: Spacing
                    }}
                  >
                    GainPerTJM :
                  </Text>

                  <Text
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      paddingLeft: Spacing,
                    }}
                  >
                    {UserDetails.gain}&nbsp;€/day
                  </Text>
                </View>

                <View
                  style={{
                    alignItems: "flex-start",
                    flexDirection: "row",
                    justifyContent: "center",
                    paddingLeft: Spacing * 2,
                    marginTop: Spacing,
                    maxHeight: "100%",
                    maxWidth: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      //paddingLeft: Spacing
                    }}
                  >
                    TotalGainAmount :
                  </Text>

                  <Text
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      paddingLeft: Spacing,
                    }}
                  >
                    {UserDetails.totalGainAmount}&nbsp;€
                  </Text>
                </View>

                <View
                  style={{
                    alignItems: "flex-start",
                    flexDirection: "row",
                    justifyContent: "center",
                    paddingLeft: Spacing * 2,
                    marginTop: Spacing,
                    maxHeight: "100%",
                    maxWidth: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      //paddingLeft: Spacing
                    }}
                  >
                    WorkedDays :
                  </Text>

                  <Text
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      paddingLeft: Spacing,
                    }}
                  >
                    {UserDetails.workedDays} &nbsp; Day
                  </Text>
                </View>

                <View
                  style={{
                    alignItems: "flex-start",
                    flexDirection: "row",
                    justifyContent: "center",
                    paddingLeft: Spacing * 2,
                    marginTop: Spacing,
                    maxHeight: "100%",
                    maxWidth: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      //paddingLeft: Spacing
                    }}
                  >
                    Status :
                  </Text>

                  <Text
                    style={{
                      fontFamily: Font["poppins-regular"],
                      color: Colors.gray,
                      textAlign: "center",
                      fontSize: Spacing * 1.8,
                      paddingLeft: Spacing,
                    }}
                  >
                    {UserDetails.status}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
};

export default Jakpot;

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
