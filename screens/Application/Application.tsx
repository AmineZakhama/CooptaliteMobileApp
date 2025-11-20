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
import { ActivityIndicator, Avatar } from "react-native-paper";
import NotificationDropDown from "../../components/NotificationDropDown";
import LoadingDots from "react-native-loading-dots";

type Props = NativeStackScreenProps<RootStackParamList, "Application">;

const Application: React.FC<Props> = ({
  navigation: { navigate },
  ...props
}) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<{
    index: number;
    parvalue: string;
  }>({ index: 0, parvalue: "all" });
  const [avatar, setavatar] = useState<string>("");
  const [search, setsearch] = useState<string>("");
  const [userData, setuserData] = useState<any>();
  const [Loading, setLoading] = useState<boolean>(true);
  const [application, setApplication] = useState<any>([]);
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
          `https://www.cooptalite.fr:8443/api/application/${userData?._id}`,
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
            console.log("eeeeeeeeeeeeeeeeee", res);
            setApplication(_.reverse(res));
            setLoading(false);
          })
          .catch((e) => {
             console.log("eeeeeeeeeeeeeeeeee", e);
            setLoading(false);
          });
      })();
    }
  }, [userData,isFocused]);

  const handleSearch = (
    val: NativeSyntheticEvent<TextInputChangeEventData>
  ) => {
    setLoading(true);
    const value = val.nativeEvent.text;
    setsearch(value);

    const queryLowered = value.toLowerCase();
    const appli = application;
    const filteredData = appli.filter((app: any) => {
      return (
        app?.offer?.title?.toLowerCase().includes(queryLowered) ||
        app?.offer?.requiredSkills
          ?.toString()
          ?.toLowerCase()
          ?.includes(queryLowered) ||
        app?.offer?.company?.name?.toLowerCase()?.includes(queryLowered)
      );
    });
    setFilteredData(filteredData);
    setTimeout(() => {
      setLoading(false);
    }, 100);
  };

  const randerData = () => {
    if (!isEmpty(search)) {
      return FilteredData;
    } else {
      return application;
    }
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

          <SearchField
            onChange={handleSearch}
            value={search}
            placeholder="Search"
          />

          <View>
            <View>
              <Text
                style={{
                  fontFamily: Font["poppins-semiBold"],
                  fontSize: Spacing * 2,
                  marginTop: Spacing * 4,
                  marginBottom: Spacing * 1,
                }}
              >
                Recent Applications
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
                  !isEmpty(randerData()) &&
                  randerData().map((offer: any) => (
                    <TouchableOpacity
                      // onPress={() => handleCardPress(offer)}
                      key={offer._id}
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
                              justifyContent: "flex-start",
                              paddingLeft: Spacing / 2,
                              paddingTop: Spacing / 2,
                            }}
                          >
                            <Image
                              style={{
                                resizeMode: "cover",
                                height: Spacing * 5,
                                width: Spacing * 5,
                                borderRadius: Spacing,
                                marginRight: Spacing * 2,
                                marginBottom: Spacing * 1.5,
                              }}
                              source={[
                                {
                                  uri: `https://www.cooptalite.fr:8443/upload/${offer?.offer?.company?.logo}`,
                                },
                              ]}
                            />

                            <View
                              style={{
                                flexDirection: "column",
                                alignSelf: "flex-start",
                              }}
                            >
                              <View
                                style={{
                                  width:
                                    offer?.title?.length >= 35 ? "80%" : "100%",
                                }}
                              >
                                <Text
                                  style={{
                                    fontFamily: Font["poppins-semiBold"],
                                    fontSize: Spacing * 1.3,
                                    color: Colors.gray,
                                    textAlign: "left",
                                  }}
                                >
                                  {offer?.offer?.company?.name}
                                </Text>

                                <Text
                                  style={{
                                    fontFamily: Font["poppins-semiBold"],
                                    fontSize: Spacing * 1.5,
                                    color: Colors.darkText,
                                    textAlign: "left",
                                  }}
                                >
                                  {offer?.offer?.title}
                                </Text>
                              </View>

                              <Text
                                style={{
                                  fontFamily: Font["poppins-semiBold"],
                                  fontSize: Spacing * 1.2,
                                  color: Colors.gray_100,
                                  textAlign: "left",
                                }}
                              >
                                {offer?.offer?.address}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent: "space-between",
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
                                  offer?.status === "rejected"
                                    ? Colors.danger
                                    : offer?.status === "inprogress"
                                    ? Colors.DarkCooptalite
                                    : offer?.status === "accepted"
                                    ? Colors.primary
                                    : Colors.gray_100,
                              }}
                            >
                              {offer?.status}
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
                              }}
                            >
                              TJM : {offer?.offer?.TJM} EURO
                            </Text>
                          </View>

                          {/* <ScrollView horizontal contentContainerStyle={{}}>
                            <View style={{ flexDirection: "row" }}>
                              {offer?.requiredSkills
                                ?.slice(1, 4)
                                ?.map(
                                  (
                                    skills:
                                      | string
                                      | number
                                      | boolean
                                      | React.ReactElement<
                                          any,
                                          | string
                                          | React.JSXElementConstructor<any>
                                        >
                                      | React.ReactFragment
                                      | React.ReactPortal
                                      | null
                                      | undefined,
                                    index: React.Key | null | undefined
                                  ) => (
                                    <View
                                      key={index}
                                      style={[
                                        {
                                          paddingHorizontal: Spacing * 2,
                                          paddingVertical: Spacing,
                                          borderWidth: 1,
                                          borderColor: Colors.white,
                                          borderRadius: Spacing,
                                          marginRight: Spacing,
                                          backgroundColor:
                                            Colors.lightCooptalite,
                                        },
                                      ]}
                                    >
                                      <Text
                                        style={{
                                          fontFamily: Font["poppins-bold"],
                                          fontSize: Spacing * 1.2,
                                          color: Colors.primary,
                                        }}
                                      >
                                        {skills}
                                      </Text>
                                    </View>
                                  )
                                )}
                            </View>
                          </ScrollView> */}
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
                      marginTop: Spacing * 10,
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

export default Application;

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
