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
  FlatList,
  Modal,
  Button,
  useWindowDimensions,
  ImageBackground,
  Share,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";

import Spacing from "../../constants/Spacing";
import Font from "../../constants/Font";
import Colors from "../../constants/Colors";
import { Entypo, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../types";
import SearchField from "../../components/SearchField";
import * as SecureStore from "expo-secure-store";
import _, { isEmpty, isNil } from "lodash";
import { useIsFocused } from "@react-navigation/native";

import * as DocumentPicker from "expo-document-picker";

import * as Animatable from "react-native-animatable";
import { ActivityIndicator, Avatar, SegmentedButtons } from "react-native-paper";
import NotificationDropDown from "../../components/NotificationDropDown";
import PopularJobCard from "../../components/common/cards/popular/PopularJobCard";
import LoadingDots from "react-native-loading-dots";
import RenderHTML from "react-native-render-html";
import { Modalize } from "react-native-modalize";
import { useToast } from "react-native-toast-notifications";

type Props = NativeStackScreenProps<RootStackParamList, "Offer">;

const OfferList: React.FC<Props> = ({ navigation: { navigate }, ...props }) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<{
    index: number;
    parvalue: string;
  }>({ index: 0, parvalue: "all" });
  const [avatar, setavatar] = useState<string>("");
  const [search, setsearch] = useState<string>("");
  const [Loading, setLoading] = useState<boolean>(true);
  const [userData, setuserData] = useState<any>();
  const [Offers, setOffers] = useState<any>([]);
  const [OffersByCat, setOffersByCat] = useState<any>([]);
  const [categories, setcategories] = useState<any>([]);
  const [show, setShow] = useState(false);
  const [readMore, setreadMore] = useState(false); //T

  const [loading, setloading] = useState(false);
  const [loading2, setloading2] = useState(false);
  const [loading3, setloading3] = useState(false);
  const [loadingCoopt, setloadingCoopt] = useState(false);

  const Height = Dimensions.get("window").height - Spacing;
  const Width = Dimensions.get("window").width - Spacing;
  const viewRef = useRef<any>(null);
  const isFocused = useIsFocused();

  const [value, setValue] = React.useState(1);

  const [selectedJob, setSelectedJob] = useState({});
  const [selectedOffer, setSelectedOffer] = useState({} as any);

  const toast = useToast();

  // const modalizeRef = useRef<Modalize>(null);

  // const onOpen = () => {
  //   modalizeRef.current?.open();
  // };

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

  // useEffect(() => {
  //   animate();
  // }, [isFocused]);

  useEffect(() => {
    if (!isEmpty(userData)) {
      (async () => {
        setLoading(true);
        await fetch(`https://www.cooptalite.fr:8443/api/offers/${activeCategoryFilter.parvalue}`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${userData?.token}`,
          },
        })
          .then((response) => response.json())
          .then((res) => {
            setOffers(res.filter((el: any) => el.status === "SHARED"));
            setOffersByCat(res.filter((el: any) => el.status === "SHARED"));
            setTimeout(() => {
              setLoading(false);
            }, 100);
          });
      })();
      if (isEmpty(categories)) {
        (async () => {
          await fetch(`https://www.cooptalite.fr:8443/api/parlist/CATOFFER`, {
            method: "GET",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${userData?.token}`,
            },
          })
            .then((response) => response.json())
            .then((res) => {
              setcategories(res);
              setTimeout(() => {
                setLoading(false);
              }, 100);
            });
        })();
      }
    }
  }, [userData, activeCategoryFilter]);

  const handleSearch = (val: NativeSyntheticEvent<TextInputChangeEventData>) => {
    // setLoading(true);
    const value = val.nativeEvent.text;
    setsearch(value);

    const queryLowered = value.toLowerCase();

    const filteredData = OffersByCat.filter((offer: any) => {
      return (
        offer.title.toLowerCase().includes(queryLowered) ||
        offer.requiredSkills.toString().toLowerCase().includes(queryLowered) ||
        offer?.company?.name.toLowerCase().includes(queryLowered)
      );
    });
    setOffers(filteredData);
  };

  const AddApplication = async (data: any) => {
    let res = await SecureStore.getItemAsync("user");
    const user = JSON.parse(res ?? "");
    let result;
    await fetch(`https://www.cooptalite.fr:8443/api/application`, {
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
          setloading(false);
          setloading2(false);
          setloading3(false);
        } else {
          toast.show("Application Created", {
            type: "success",
            placement: "top",
            duration: 4000,
            animationType: "slide-in", //zoom-in
          });
          setloading(false);
          setloading2(false);
          setloading3(false);
        }
        result = res;
      });
  };

  const onShare = async (cv: boolean, cvfile: string) => {
    console.log("eeeeeeeeeeeeeeeeeeeeeeeeeeeeeee", cv, cvfile);
    if (!cv) {
      setloadingCoopt(true);
    } else {
      setloading2(true);
    }
    let res = await SecureStore.getItemAsync("user");
    const user = JSON.parse(res ?? "");

    let message = "";
    const token = _.replace(user?.token, ".", "*");

    await fetch(`https://www.cooptalite.fr:8443/api/cooptation`, {
      method: "POST",
      body: JSON.stringify({
        member: user?._id,
        candidat: null,
        status: "send",
        trustrate: "0",
        type: "offer",
        offer: selectedOffer._id,
        primeOffer: selectedOffer?.primeOffer,
        cvs: cv ? [cvfile] : [],
      }),
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${user?.token}`,
      },
    })
      .then((response) => response.json())
      .then(async (res) => {
        console.log("eeeeeeeeeeeeeeeeeeeeeeeeee done ", res._id);
        message = `https://www.cooptalite.fr:8443/pages/cooptation/offer/${selectedOffer?._id}/0/default/${res._id}/${user?._id}/${token}`;
      });

    if (!cv) {
      try {
        await Share.share({
          message,
        });
        setloadingCoopt(false);
        setloading2(false);
      } catch (error: any) {
        setloadingCoopt(false);
        setloading2(false);
      }
    } else {
      // setShow(false);
      setloading2(false);
      toast.show("Cooptation Created", {
        type: "success",
        placement: "top",
        duration: 4000,
        animationType: "slide-in", //zoom-in
      });
    }
  };

  const uploadCV = async (singleFile: any, cv: boolean, type: string) => {
    console.log("ssss", singleFile, cv, type);
    if (!cv) {
      if (type === "Apply") {
        setloading(true);
        console.log("loading");
      }
    }

    if (type === "coopt") {
      setloading2(true);
    }

    // Check if any file is selected or not

    let res = await SecureStore.getItemAsync("user");
    const user = JSON.parse(res ?? "");

    let responseJson: any;
    console.log("singleFile", singleFile);
    if (singleFile) {
      console.log("responseJsonxxx");
      // If file selected then create FormData
      const fileToUpload = singleFile;
      const datas = new FormData();

      const filenameWithExtension = fileToUpload.uri.substring(fileToUpload.uri.lastIndexOf("/") + 1);
      const filename = filenameWithExtension.substring(0, filenameWithExtension.lastIndexOf("."));
      const extension = filenameWithExtension.substring(filenameWithExtension.lastIndexOf(".") + 1);
      console.log("responseJsonxxxsssssssss");
      const fileData = {
        name: `${filename}.${extension}`,
        uri: fileToUpload.uri,
      };
      console.log("fileData", fileData);
      datas.append("file", fileData as any);

      await fetch("https://cooptalite.fr:8443/upload", {
        method: "POST",
        body: datas,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
        .then((resulta) => resulta?.json())
        .then((res) => (responseJson = res))
        .catch((err) => {
          console.log("errrooror", err);
        });
      console.log("responseJson", responseJson);
      if (true) {
        setloading(false);
        const data = {
          user: user?._id,
          offer: selectedOffer?._id,
          status: "init",
          cv: responseJson?.filename ?? "",
          type: selectedOffer?.typeOffer ?? "internal",
          company: selectedOffer?.company?._id ?? null,
          submitedSkills: [],
        };
        if (cv) {
          onShare(true, responseJson?.filename);
        } else {
          console.log("data", data);
          AddApplication(data);
        }
      } else {
        setloading(false);
        setloading2(false);
        setloading3(false);
        return null;
      }
    } else {
      setloading(false);
      setloading2(false);
      setloading3(false);
      // If no file selected the show alert
      alert("Please Select File first");
    }
  };

  const handelApply = async () => {
    let result: any = await DocumentPicker.getDocumentAsync({ type: "*/*" });
    console.log("result", result);

    if (!result.cancelled && result.assets[0]?.uri) {
      uploadCV(result.assets[0], false, "Apply");
    }
  };

  const handelShareCv = async () => {
    let result: any = await DocumentPicker.getDocumentAsync({ type: "*/*" });
    if (!result.cancelled && result.assets[0]?.uri) {
      uploadCV(result.assets[0], true, "coopt");
    }
  };

  const handleCardPress = (item: any) => {
    setSelectedJob(item._id);
    setSelectedOffer(item);
    setShow(true);
    // onOpen();
  };

  return (
    // <Animatable.View ref={viewRef}>
    !Loading ? (
      <>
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

            <View
              style={{
                marginBottom: Spacing * 4,
                marginTop: Spacing * 4,
              }}
            >
              <View
                style={{
                  marginBottom: Spacing * 2,
                }}
              >
                <Text
                  style={{
                    fontSize: Spacing * 2,
                    fontFamily: Font["poppins-bold"],
                    color: Colors.text,
                  }}
                >
                  Explore Ower Chosen
                  <Text
                    style={{
                      fontSize: Spacing * 2,
                      color: Colors.primary,
                    }}
                  >
                    {" "}
                    Offers
                  </Text>{" "}
                  For You
                </Text>
              </View>

              <FlatList
                data={Offers}
                renderItem={({ item }) => (
                  <PopularJobCard item={item} selectedJob={selectedJob} handleCardPress={handleCardPress} />
                )}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ columnGap: Spacing }}
                horizontal
              />
            </View>

            <SearchField onChange={handleSearch} value={search} placeholder="Find Your offer" />

            <View>
              <View>
                <Text
                  style={{
                    fontFamily: Font["poppins-semiBold"],
                    fontSize: Spacing * 2,
                    marginTop: Spacing * 3,
                    marginBottom: Spacing * 1,
                  }}
                >
                  List Offers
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
                    !isEmpty(Offers) &&
                    Offers.map((offer: any) => (
                      <TouchableOpacity onPress={() => handleCardPress(offer)} key={offer._id}>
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
                                    uri: `https://www.cooptalite.fr:8443/upload/${offer?.company?.logo}`,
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
                                    width: offer?.title?.length >= 35 ? "80%" : "100%",
                                  }}
                                >
                                  <Text
                                    style={{
                                      fontFamily: Font["poppins-semiBold"],
                                      fontSize: Spacing * 1.5,
                                      color: Colors.darkText,
                                      textAlign: "left",
                                    }}
                                  >
                                    {offer.title}
                                  </Text>
                                </View>

                                <Text
                                  style={{
                                    fontFamily: Font["poppins-semiBold"],
                                    fontSize: Spacing * 1.4,
                                    color: Colors.gray_100,
                                    textAlign: "left",
                                  }}
                                >
                                  {offer?.contract}
                                </Text>
                              </View>
                            </View>

                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                                marginBottom: Spacing / 5,
                              }}
                            >
                              <Text
                                style={{
                                  fontFamily: Font["poppins-semiBold"],
                                  fontSize: Spacing * 1,
                                  color: Colors.secondary,
                                  padding: Spacing / 1.5,
                                }}
                              >
                                Posted at {offer.date}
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
                                TJM : {offer.TJM} EURO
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

        <Modal visible={show} animationType="fade" transparent={true}>
          <ScrollView>
            <View
              style={{
                marginTop: Spacing * 7,
                backgroundColor: Colors.white,
                borderTopEndRadius: Spacing * 3,
                borderTopStartRadius: Spacing * 3,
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
                minHeight: Spacing * 5,
                minWidth: Spacing * 5,
                // overflow: "visible",
              }}
            >
              <TouchableOpacity
                style={{
                  backgroundColor: Colors.lightPrimary,
                  borderRadius: 500,
                  width: 50,
                  height: 50,
                  marginLeft: Spacing,
                  marginTop: Spacing,
                }}
                onPress={() => {
                  setShow(!show);
                }}
              >
                <Text
                  style={{
                    textAlign: "center",
                    color: Colors.DarkCooptalite,
                    fontSize: Spacing * 3,
                    // marginLeft: Spacing,
                    marginTop: Spacing / 2,
                  }}
                >
                  X
                </Text>
              </TouchableOpacity>

              <View>
                <View
                  style={{
                    alignItems: "center",
                    flexDirection: "column",
                  }}
                >
                  <View>
                    <Image
                      source={[
                        {
                          uri: !isEmpty(selectedOffer?.company?.logo)
                            ? `https://www.cooptalite.fr:8443/upload/${selectedOffer?.company?.logo}`
                            : `https://www.cooptalite.fr:8443/upload/${selectedOffer?.image}`,
                        },
                      ]}
                      style={{
                        resizeMode: "cover",
                        height: Spacing * 8,
                        width: Spacing * 8,
                      }}
                    />
                  </View>

                  <View
                    style={{
                      marginTop: Spacing * 2,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: Spacing * 2,
                        fontFamily: Font["poppins-bold"],
                        color: Colors.text,
                        textAlign: "center",
                        flexWrap: "wrap",
                        marginBottom: Spacing * 1,
                      }}
                    >
                      {selectedOffer?.title}
                    </Text>

                    {/* COMPANY */}
                    <View
                      style={{
                        alignItems: "center",
                        flexDirection: "row",
                        justifyContent: "center",
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          justifyContent: "space-between",
                          marginBottom: Spacing,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: Spacing * 1.5,
                            fontFamily: Font["poppins-regular"],
                            color: Colors.text,
                            textAlign: "center",
                          }}
                        >
                          {selectedOffer?.company?.name}
                        </Text>

                        <Entypo
                          style={{
                            textAlign: "center",
                            paddingLeft: Spacing,
                            paddingRight: Spacing / 7,
                          }}
                          name="location-pin"
                          size={Spacing * 2}
                          color={Colors.gray_100}
                        />

                        <Text
                          style={{
                            fontSize: Spacing * 1.5,
                            fontFamily: Font["poppins-regular"],
                            color: Colors.gray,
                            textAlign: "center",
                          }}
                        >
                          {selectedOffer?.address}
                        </Text>
                      </View>
                    </View>

                    {/* Type */}
                    <View
                      style={{
                        alignItems: "center",
                        flexDirection: "row",
                        justifyContent: "space-between",
                        marginTop: Spacing * 2,

                        paddingLeft: Spacing * 2,
                        paddingRight: Spacing * 2,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          justifyContent: "center",
                          paddingRight: Spacing * 2,
                        }}
                      >
                        <MaterialCommunityIcons
                          style={{
                            textAlign: "center",
                            paddingRight: Spacing - 3,
                          }}
                          size={Spacing * 4}
                          color={Colors.primary}
                          name="briefcase-clock"
                        />

                        <Text
                          style={{
                            fontSize: Spacing * 2,
                            fontFamily: Font["poppins-regular"],
                            color: Colors.gray,
                            textAlign: "center",
                            paddingTop: Spacing - 3,
                          }}
                        >
                          {selectedOffer?.contract}
                        </Text>
                      </View>

                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          justifyContent: "center",
                          // marginBottom: Spacing,
                        }}
                      >
                        <MaterialCommunityIcons
                          style={{
                            textAlign: "center",
                            paddingRight: Spacing - 3,
                          }}
                          size={Spacing * 4}
                          color={Colors.primary}
                          name="currency-eur"
                        />

                        <Text
                          style={{
                            fontSize: Spacing * 2,
                            fontFamily: Font["poppins-regular"],
                            color: Colors.gray,
                            textAlign: "center",
                            paddingTop: Spacing - 3,
                          }}
                        >
                          {selectedOffer?.TJM} TJM
                        </Text>
                      </View>
                    </View>

                    {/* TABs */}
                    <View
                      style={{
                        marginTop: Spacing * 2,
                        paddingLeft: Spacing * 2,
                        paddingRight: Spacing * 2,
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexDirection: "row",
                      }}
                    >
                      <TouchableOpacity onPress={() => setValue(1)}>
                        <Text
                          style={{
                            color: Colors.white,
                            backgroundColor: value === 1 ? Colors.primary : Colors.gray_100,
                            padding: Spacing,
                            borderRadius: Spacing,
                            fontFamily: Font["poppins-semiBold"],
                            fontSize: Spacing * 1.4,
                            marginTop: Spacing,
                          }}
                        >
                          Description
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => setValue(2)}>
                        <Text
                          style={{
                            color: Colors.white,
                            backgroundColor: value === 2 ? Colors.primary : Colors.gray_100,
                            padding: Spacing,
                            borderRadius: Spacing,
                            fontFamily: Font["poppins-semiBold"],
                            fontSize: Spacing * 1.4,
                            marginTop: Spacing,
                            marginLeft: Spacing,
                            marginRight: Spacing,
                          }}
                        >
                          Required Skills
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => setValue(3)}>
                        <Text
                          style={{
                            color: Colors.white,
                            backgroundColor: value === 3 ? Colors.primary : Colors.gray_100,
                            padding: Spacing,
                            borderRadius: Spacing,
                            fontFamily: Font["poppins-semiBold"],
                            fontSize: Spacing * 1.4,
                            marginTop: Spacing,
                          }}
                        >
                          Apply / Coop
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Description */}
                    <View
                      style={{
                        marginTop: Spacing * 2,
                        paddingLeft: Spacing * 2,
                        paddingRight: Spacing * 2,
                        justifyContent: "space-around",
                        alignItems: "center",
                        flexDirection: "row",
                        width: "100%",
                      }}
                    >
                      {value === 1 ? (
                        <ScrollView
                          horizontal
                          style={{
                            height: "100%",
                            width: "100%",
                          }}
                        >
                          <View>
                            <Text
                              style={{
                                color: Colors.primary,
                                fontFamily: Font["poppins-semiBold"],
                                fontSize: Spacing * 2,
                                marginBottom: Spacing,
                                textAlign: "left",
                              }}
                            >
                              Offer Description :
                            </Text>

                            {readMore ? (
                              <Text
                                style={{
                                  color: Colors.gray,
                                  fontFamily: Font["poppins-regular"],
                                  fontSize: Spacing * 1.4,
                                }}
                              >
                                <RenderHTML
                                  tagsStyles={{
                                    body: {
                                      whiteSpace: "normal",
                                      overflow: "visible",
                                      fontSize: Spacing * 1.2,
                                    },
                                  }}
                                  source={{
                                    html: `${selectedOffer?.description}`,
                                  }}
                                />
                              </Text>
                            ) : (
                              <Text
                                style={{
                                  color: Colors.text,
                                  fontFamily: Font["poppins-regular"],
                                  fontSize: Spacing * 1.4,
                                }}
                              >
                                <RenderHTML
                                  tagsStyles={{
                                    body: {
                                      whiteSpace: "normal",
                                      overflow: "visible",
                                      fontSize: Spacing * 1.2,
                                    },
                                  }}
                                  source={{
                                    html: `${
                                      selectedOffer?.description?.length > Spacing * 45
                                        ? selectedOffer?.description?.slice(1, Spacing * 45)
                                        : selectedOffer?.description
                                    }`,
                                  }}
                                />
                                ...
                              </Text>
                            )}

                            {selectedOffer?.description?.length > Spacing * 45
                              ? !readMore && (
                                  <TouchableOpacity onPress={() => setreadMore(!readMore)}>
                                    <Text
                                      style={{
                                        color: Colors.primary,
                                        fontFamily: Font["poppins-semiBold"],
                                        fontSize: Spacing * 1.4,
                                        marginTop: Spacing,
                                      }}
                                    >
                                      Read More...
                                    </Text>
                                  </TouchableOpacity>
                                )
                              : null}
                          </View>
                        </ScrollView>
                      ) : value === 2 ? (
                        <View>
                          <ScrollView
                            horizontal
                            contentContainerStyle={{
                              paddingVertical: Spacing,
                              marginTop: Spacing,
                              marginBottom: Spacing,
                            }}
                          >
                            <View
                              style={{
                                flexDirection: "column",
                                paddingBottom: Spacing * 25,
                              }}
                            >
                              {selectedOffer?.requiredSkills?.map(
                                (
                                  skills:
                                    | string
                                    | number
                                    | boolean
                                    | React.ReactElement<any, string | React.JSXElementConstructor<any>>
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
                                        borderRadius: Spacing * 2,
                                        marginBottom: Spacing * 2,
                                        backgroundColor: Colors.lightCooptalite,
                                      },
                                    ]}
                                  >
                                    <Text
                                      style={{
                                        fontFamily: Font["poppins-bold"],
                                        fontSize: Spacing * 1.2,
                                        color: Colors.primary,
                                        textAlign: "center",
                                      }}
                                    >
                                      {skills}
                                    </Text>
                                  </View>
                                )
                              )}
                            </View>
                          </ScrollView>
                        </View>
                      ) : (
                        <View
                          style={{
                            paddingHorizontal: Spacing * 2,
                            paddingVertical: Spacing * 4,
                            flexDirection: "column",
                            marginBottom: Spacing * 2,
                          }}
                        >
                       
                          <TouchableOpacity
                            style={{
                              backgroundColor: Colors.DarkCooptalite,
                              padding: Spacing,
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent: "space-evenly",
                              borderRadius: Spacing,
                              marginBottom: Spacing * 2,
                              width: "100%",
                            }}
                            onPress={handelApply}
                          >
                                     {loading ? (
                              <ActivityIndicator size="large" color={Colors.white} />
                            ) : (
                            <Text
                              style={{
                                fontFamily: Font["poppins-semiBold"],
                                color: Colors.onPrimary,
                                fontSize: Spacing * 1.7,
                                marginLeft: Spacing / 2,
                              }}
                            >
                              Apply
                            </Text>
                              )}
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={{
                              backgroundColor: Colors.primary,
                              padding: Spacing,
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent: "space-evenly",
                              borderRadius: Spacing,
                              marginBottom: Spacing * 2,
                              width: "100%",
                            }}
                            onPress={handelShareCv}
                          >
                            {loading2 ? (
                              <ActivityIndicator size="large" color={Colors.white} />
                            ) : (
                              <Text
                                style={{
                                  fontFamily: Font["poppins-semiBold"],
                                  color: Colors.onPrimary,
                                  fontSize: Spacing * 1.7,
                                  marginLeft: Spacing / 2,
                                }}
                              >
                                Coop With CV
                              </Text>
                            )}
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={{
                              backgroundColor: Colors.darkText,
                              padding: Spacing,
                              flexDirection: "row",
                              alignItems: "center",
                              marginBottom: Spacing * 2,
                              justifyContent: "space-evenly",
                              borderRadius: Spacing,
                              width: "100%",
                            }}
                            onPress={() => onShare(false, "")}
                          >
                            {loadingCoopt ? (
                              <ActivityIndicator size="large" color={Colors.white} />
                            ) : (
                              <Text
                                style={{
                                  fontFamily: Font["poppins-semiBold"],
                                  color: Colors.onPrimary,
                                  fontSize: Spacing * 1.7,
                                  marginLeft: Spacing / 2,
                                }}
                              >
                                Share Link
                              </Text>
                            )}
                          </TouchableOpacity>

                          <Text
                            style={{
                              color: Colors.text,
                              padding: Spacing,
                              borderRadius: Spacing,
                              textAlign: "center",
                              fontFamily: Font["poppins-semiBold"],
                              fontSize: Spacing * 1.4,
                              marginTop: Spacing * 2,
                              marginBottom: Spacing * 2,
                            }}
                          >
                            Grandir ensemble, main dans la main, une alliance de talents pour un avenir radieux grâce à la
                            cooptation, telle est la clé de notre réussite collective.
                          </Text>

                          <View
                            style={{
                              alignItems: "center",
                              flexDirection: "column",
                            }}
                          >
                            <ImageBackground
                              style={{
                                height: 100,
                              }}
                              // resizeMode="contain"
                              source={require("../../assets/images/splash2.png")}
                            />
                          </View>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </View>
            </View>
            {/* </SafeAreaView> */}
          </ScrollView>
        </Modal>
      </>
    ) : (
      <View style={styles.loadingScreen}>
        <View style={styles.dotsWrapper}>
          <LoadingDots colors={["#00aaa8", "#008987", "#006e6d", "#005957"]} />
        </View>
      </View>
    )
    // {/* </Animatable.View> */}
  );
};

export default OfferList;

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
