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
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../types";
import SearchField from "../../components/SearchField";
import * as SecureStore from "expo-secure-store";
import _, { isEmpty } from "lodash";
import { useIsFocused } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";
import { ActivityIndicator, Avatar, IconButton } from "react-native-paper";
import NotificationDropDown from "../../components/NotificationDropDown";
import Icon, { Icons } from "../../components/Icons";
import LoadingDots from "react-native-loading-dots";

type Props = NativeStackScreenProps<RootStackParamList, "Cooptation">;

const CooptationList: React.FC<Props> = ({
  navigation: { navigate },
  ...props
}) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<{
    index: number;
    value: string;
  }>({ index: 0, value: "all" });
  const [avatar, setavatar] = useState<string>("");
  const [search, setsearch] = useState<string>("");
  const [userData, setuserData] = useState<any>();
  const [Cooptations, setCooptations] = useState<any>([]);
  const [Loading, setLoading] = useState<boolean>(true);
  const [CooptationsByStatus, setCooptationsByStatus] = useState<any>([]);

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
        setavatar(
          `https://www.cooptalite.fr:8443/upload/${
            JSON.parse(userData)?.profileData?.header?.avatar
          }`
        );
        setuserData(JSON.parse(userData));
      }
    })();
  }, []);

  // useEffect(() => {
  //   animate();
  // }, [isFocused]);

  useEffect(() => {
    if (!isEmpty(userData)) {
      (async () => {
        setLoading(true);
        await fetch(
          `https://www.cooptalite.fr:8443/api/cooptation/${userData._id}`,
          {
            method: "GET",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${userData?.token}`,
            },
          }
        )
          .then((response) => response.json())
          .then((res) => {
            setCooptations(
             _.reverse(res.filter(
                (el: any) =>
                  el?.member?._id === userData?._id ||
                  el?.cooptation?.create_by?._id === userData?._id
              )
            )) 
            setCooptationsByStatus(
              res.filter(
                (el: any) =>
                  el?.member?._id === userData?._id ||
                  el?.cooptation?.create_by?._id === userData?._id
              )
            );

            setTimeout(() => {
              setLoading(false);
            }, 100);
          });
      })();
    }
  }, [userData]);

  const handleSearch = (
    val: NativeSyntheticEvent<TextInputChangeEventData>
  ) => {
    setLoading(true);
    const value = val.nativeEvent.text;
    setsearch(value);

    const queryLowered = value.toLowerCase();

    const filteredData = Cooptations.filter((cooptation: any) => {
      return (
        cooptation?.offer?.title?.toLowerCase().includes(queryLowered) ||
        cooptation?.candidat?.profileData.header.username
          .toLowerCase()
          .includes(queryLowered) ||
        cooptation?.type?.toLowerCase().includes(queryLowered)
      );
    });
    setCooptationsByStatus(filteredData);
    setTimeout(() => {
      setLoading(false);
    }, 100);

    if (activeCategoryFilter.index !== 0) {
      setActiveCategoryFilter({ index: 0, value: "all" });
    }
  };

  const handleStatus = (value: any, index: any) => {
    setActiveCategoryFilter({
      index,
      value,
    });

    if (value !== "all") {
      setLoading(true);
      const updatedData = Cooptations.filter((item: any) => {
        const startsWith = item?.status
          .toLowerCase()
          .startsWith(value.toLowerCase());

        const includes = item?.status
          .toLowerCase()
          .includes(value.toLowerCase());

        if (startsWith) {
          return startsWith;
        } else if (!startsWith && includes) {
          return includes;
        } else return null;
      });
      setCooptationsByStatus(updatedData);
      setTimeout(() => {
        setLoading(false);
      }, 100);
    } else {
      setCooptationsByStatus(Cooptations);
      setTimeout(() => {
        setLoading(false);
      }, 100);
    }
    setsearch("");
  };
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
              marginTop: Platform.OS !== "ios" ? Spacing * 4 : 0,
              marginBottom: Spacing * 3,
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
                  Hi, {userData?.profileData?.header?.username} !
                </Text>
              </View>
            </TouchableOpacity>
            <NotificationDropDown />
          </View>
          <View
            style={{
              paddingVertical: Spacing,
            }}
          >
            <SearchField
              onChange={handleSearch}
              value={search}
              placeholder="Search"
            />
          </View>

          <View>
            <Text
              style={{
                fontFamily: Font["poppins-semiBold"],
                fontSize: Spacing * 2,
                marginTop: Spacing * 2,
              }}
            >
              Status
            </Text>
            <ScrollView
              horizontal
              contentContainerStyle={{
                paddingVertical: Spacing,
              }}
            >
              {[
                { value: "all", label: "all", id: 0 },
                { value: "inprogress", label: "In Progress", id: 1 },
                { value: "send", label: "Send", id: 2 },
                { value: "accepted", label: "Accepted", id: 3 },
                { value: "rejected", label: "Rejected", id: 4 },
              ].map((category, index) => (
                <TouchableOpacity
                  onPress={() => {
                    handleStatus(category.value, index);
                  }}
                  style={[
                    {
                      paddingHorizontal: Spacing * 2,
                      paddingVertical: Spacing / 2,
                      borderWidth: 1,
                      borderColor: Colors.white,
                      borderRadius: Spacing * 2,
                      marginRight: Spacing,
                      marginBottom: Spacing / 2,
                      marginTop: Spacing,
                      backgroundColor: Colors.lightCooptalite,
                    },
                    !(activeCategoryFilter?.index === index) && {
                      backgroundColor: Colors.primary,
                    },
                  ]}
                  key={index}
                >
                  <Text
                    style={{
                      color: !(activeCategoryFilter?.index === index)
                        ? Colors.white
                        : Colors.gray,
                      fontSize: Spacing * 1.4,
                      fontFamily: Font["poppins-regular"],
                    }}
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View>
              <Text
                style={{
                  fontFamily: Font["poppins-semiBold"],
                  fontSize: Spacing * 2,
                  marginTop: Spacing * 1,
                  marginBottom: Spacing * 1,
                }}
              >
                List of cooptation
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignSelf: "center",
                }}
              >
                {!Loading ? (
                  !isEmpty(CooptationsByStatus) &&
                  CooptationsByStatus.map((cooptation: any) => (
                    <TouchableOpacity
                      // onPress={() => handleCardPress(offer)}
                      key={cooptation._id}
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
                              marginTop: Spacing * 2,
                            }}
                          >
                            <Text
                              style={{
                                fontFamily: Font["poppins-semiBold"],
                                fontSize: Spacing * 1.5,
                                color: Colors.gray,
                                textAlign: "left",
                              }}
                            >
                              {
                                cooptation?.member?.profileData?.header
                                  ?.username
                              }
                            </Text>

                            <MaterialCommunityIcons
                              style={{
                                textAlign: "center",
                                paddingRight: Spacing - 3,
                                paddingLeft: Spacing - 3,
                              }}
                              size={Spacing * 4}
                              color={Colors.gray}
                              name="account-convert"
                            />

                            <Text
                              style={{
                                fontFamily: Font["poppins-semiBold"],
                                fontSize: Spacing * 1.5,
                                color: Colors.darkText,
                                textAlign: "left",
                              }}
                            >
                              {
                                cooptation?.candidat?.profileData?.header
                                  ?.username ?? "NONE"
                              }
                            </Text>
                          </View>
                        </View>

                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-around",
                            marginBottom: Spacing / 5,
                            marginTop: Spacing * 2,
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: Font["poppins-semiBold"],
                              fontSize: Spacing * 1.2,
                              color: Colors.white,
                              paddingHorizontal: Spacing * 2,
                              paddingVertical: Spacing / 1.2,
                              borderRadius: Spacing,
                              textTransform: "uppercase",
                              backgroundColor:
                                cooptation?.status === "rejected"
                                  ? Colors.danger
                                  : cooptation?.status === "inprogress"
                                  ? Colors.DarkCooptalite
                                  : cooptation?.status === "accepted"
                                  ? Colors.success
                                  : Colors.gray_100,
                            }}
                          >
                            {cooptation?.status}
                          </Text>

                          <View
                            style={{
                              width: Spacing / 2,
                              height: Spacing / 2,
                              flexDirection: "row",
                              alignItems: "center",
                              // backgroundColor: Colors.secondary,
                              borderRadius: Spacing,
                              marginHorizontal: Spacing,
                            }}
                          />
                          <Text
                            style={{
                              fontFamily: Font["poppins-semiBold"],
                              fontSize: Spacing * 1.3,
                              color: Colors.primary,
                              textTransform: "uppercase",
                            }}
                          >
                            {`${cooptation?.offer?.title?.slice(0, 20)  ?? "Portage" } ` }
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))
                ) : (
                  <ActivityIndicator
                    style={{
                      alignItems: "center",
                      flexDirection: "column",
                      justifyContent: "center",
                      marginTop: Spacing * 5,
                      flex: 1,
                    }}
                    size="large"
                    color={Colors.primary}
                  />
                )}
              </View>
            </View>
          </View>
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

export default CooptationList;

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
