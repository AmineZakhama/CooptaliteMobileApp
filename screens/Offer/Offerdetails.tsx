import {
  Button,
  Dimensions,
  Image,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  AntDesign,
  Entypo,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import Spacing from "../../constants/Spacing";
import Colors from "../../constants/Colors";
import Font from "../../constants/Font";
import _, { isEmpty, isNil } from "lodash";
import * as DocumentPicker from "expo-document-picker";
import * as SecureStore from "expo-secure-store";
import { useToast } from "react-native-toast-notifications";
import { ActivityIndicator } from "react-native-paper";
import RenderHTML from "react-native-render-html";

const OfferDetails: React.FC<any> = ({ route, navigation }) => {
  const IMAGE_HEIGHT = 440;

  const toast = useToast();

  const offer = route.params.offer;

  const [readMore, setreadMore] = useState(false); //To show ur remaining Text
  const [loading, setloading] = useState(false);
  const [loadingCoopt, setloadingCoopt] = useState(false);
  const [show, setShow] = useState(false);

  const Width = Dimensions.get("window").width;
  const Height = Dimensions.get("window").height;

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
        } else {
          toast.show("Application Created", {
            type: "success",
            placement: "top",
            duration: 4000,
            animationType: "slide-in", //zoom-in
          });
          setloading(false);
        }
        result = res;
      });
  };

  const uploadCV = async (singleFile: any, cv: boolean) => {
    if (!cv) {
      setloading(true);
    }

    // Check if any file is selected or not

    let res = await SecureStore.getItemAsync("user");
    const user = JSON.parse(res ?? "");

    let responseJson;
    if (singleFile != null) {
      // If file selected then create FormData
      const fileToUpload = singleFile;
      const datas = new FormData();

      const filenameWithExtension = fileToUpload.uri.substring(
        fileToUpload.uri.lastIndexOf("/") + 1
      );
      const filename = filenameWithExtension.substring(
        0,
        filenameWithExtension.lastIndexOf(".")
      );
      const extension = filenameWithExtension.substring(
        filenameWithExtension.lastIndexOf(".") + 1
      );

      const fileData = {
        name: `${filename}.${extension}`,
        uri: fileToUpload.uri,
      };
      datas.append("file", fileData as any);
      // Please change file upload URL
      let res = await fetch("https://www.cooptalite.fr:8443/upload", {
        method: "post",
        body: datas,
        headers: {
          "Content-Type": "multipart/form-data", // add this
        },
      });

      responseJson = await res?.json();
      if (!isNil(responseJson?.filename)) {
        //setloading(false)
        const data = {
          user: user?._id,
          offer: offer?._id,
          status: "init",
          cv: responseJson?.filename,
          type: offer?.typeOffer ?? "internal",
          company: offer?.company?._id ?? null,
          submitedSkills: [],
        };
        if (cv) {
          onShare(true, responseJson?.filename);
        } else {
          AddApplication(data);
        }
      } else {
        setloading(false);
        return null;
      }
    } else {
      setloading(false);
      // If no file selected the show alert
      alert("Please Select File first");
    }
  };

  const handelApply = async () => {
    let result: any = await DocumentPicker.getDocumentAsync({});
    if (!result.cancelled && result?.uri) {
      uploadCV(result, false);
    }
  };

  const handelShareCv = async () => {
    let result: any = await DocumentPicker.getDocumentAsync({});
    if (!result.cancelled && result?.uri) {
      uploadCV(result, true);
    }
  };

  const onShare = async (cv: boolean, cvfile: string) => {
    if (!cv) {
      setloadingCoopt(true);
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
        offer: offer._id,
        primeOffer: offer?.primeOffer,
        cvs: cv ? [cvfile] : [],
      }),
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${user?.token}`,
      },
    })
      .then((response) => response.json())
      .then(async (res) => {
        message = `https://www.cooptalite.fr:8443/pages/cooptation/offer/${offer?._id}/0/default/${res._id}/${user?._id}/${token}`;
      });

    if (!cv) {
      try {
        await Share.share({
          message,
        });
        setloadingCoopt(false);
      } catch (error: any) {
        setloadingCoopt(false);
      }
    } else {
      setShow(false);
    }
  };

  const source = {
    html: `${offer?.description}`,
  };

  const source2 = {
    html: `${
      offer?.description.length > Spacing * 45
        ? offer?.description.slice(1, Spacing * 45)
        : offer?.description
    }`,
  };

  return (
    <SafeAreaView>
      <ScrollView>
        <View
          style={{
            paddingHorizontal: Spacing * 2,
          }}
        >
          <View
            style={{
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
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
                marginTop: Platform.OS === "ios" ? Spacing * 3 : Spacing * 7,
                marginBottom: Spacing * 1.7,
                padding: Spacing,
              }}
            >
              <Image
                source={[
                  {
                    uri: !isEmpty(offer?.company?.logo)
                      ? `https://www.cooptalite.fr:8443/upload/${offer?.company?.logo}`
                      : `https://www.cooptalite.fr:8443/upload/${offer?.image}`,
                  },
                ]}
                style={{
                  resizeMode: "cover",
                  height: Spacing * 10,
                  width: Spacing * 10,
                }}
              />
            </View>

            <Text
              style={{
                fontSize: Spacing * 2,
                fontFamily: Font["poppins-bold"],
                color: Colors.text,
                //textAlign: 'center',
                flexWrap: "wrap",
                marginBottom: Spacing * 1,
              }}
            >
              {offer?.title}
            </Text>

            <Text
              style={{
                fontSize: Spacing * 1.5,
                fontFamily: Font["poppins-regular"],
                color: Colors.secondary,
                //textAlign: 'center',
                marginBottom: Spacing * 1,
              }}
            >
              {offer?.company?.name}
            </Text>

            <View
              style={{
                marginTop: Spacing * 2,
                marginBottom: Spacing * 1.5,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                }}
              >
                <Entypo
                  style={{
                    textAlign: "center",
                  }}
                  name="location-pin"
                  size={Spacing * 2}
                  color={Colors.gray}
                />

                <Text
                  style={{
                    fontSize: Spacing * 1.2,
                    fontFamily: Font["poppins-semiBold"],
                    color: Colors.darkText,
                    textAlign: "center",
                  }}
                >
                  {offer?.address} . {offer.type}
                </Text>
              </View>
            </View>
          </View>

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
            }}
          >
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-around",
                flex: 1,
                paddingTop: Spacing * 1.5,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-around",
                  flex: 1,
                  paddingBottom: Spacing * 1.5,
                }}
              >
                {/* Applications */}
                <View
                  style={{
                    flexDirection: "column",
                    flexWrap: "wrap",
                    justifyContent: "space-around",
                  }}
                >
                  <MaterialCommunityIcons
                    style={{
                      textAlign: "center",
                    }}
                    name="briefcase-upload"
                    size={Spacing * 4}
                    color={Colors.gray}
                  />

                  <Text
                    style={{
                      fontSize: Spacing * 1.5,
                      fontFamily: Font["poppins-regular"],
                      color: Colors.secondary,
                      textAlign: "center",
                    }}
                  >
                    Application
                  </Text>

                  <Text
                    style={{
                      fontSize: Spacing * 1.2,
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.darkText,
                      textAlign: "center",
                    }}
                  >
                    {offer.applynbr}
                  </Text>
                </View>

                {/* JobType */}
                <View
                  style={{
                    flexDirection: "column",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                  }}
                >
                  <MaterialCommunityIcons
                    style={{
                      textAlign: "center",
                    }}
                    size={Spacing * 4}
                    color={Colors.primary}
                    name="briefcase-clock"
                  />

                  <Text
                    style={{
                      fontSize: Spacing * 1.5,
                      fontFamily: Font["poppins-regular"],
                      color: Colors.secondary,
                      textAlign: "center",
                    }}
                  >
                    Job Type
                  </Text>

                  <Text
                    style={{
                      fontSize: Spacing * 1.2,
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.darkText,
                      textAlign: "center",
                    }}
                  >
                    {offer?.contract}
                  </Text>
                </View>

                {/* JobType */}
                <View
                  style={{
                    flexDirection: "column",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                  }}
                >
                  <MaterialCommunityIcons
                    style={{
                      textAlign: "center",
                    }}
                    size={Spacing * 4}
                    color={"#005B61"}
                    name="currency-eur"
                  />

                  <Text
                    style={{
                      fontSize: Spacing * 1.5,
                      fontFamily: Font["poppins-regular"],
                      color: Colors.secondary,
                      textAlign: "center",
                    }}
                  >
                    TJM
                  </Text>

                  <Text
                    style={{
                      fontSize: Spacing * 1.2,
                      fontFamily: Font["poppins-semiBold"],
                      color: Colors.darkText,
                      textAlign: "center",
                    }}
                  >
                    {offer.TJM}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignContent: "center",
              alignItems: "center",
              justifyContent: "center",
              marginTop: Spacing * 2,
              marginBottom: Spacing * 5,
              marginLeft: Spacing * 3,
            }}
          >
            <View
              style={{
                backgroundColor: Colors.white,
                paddingVertical: Spacing,
                paddingHorizontal: Spacing,
                borderRadius: Spacing,
                width: Spacing * 14,
              }}
            >
              <Text
                style={{
                  fontFamily: Font["poppins-regular"],
                  color: Colors.gray_100,
                  paddingVertical: Spacing / 2,
                }}
              >
                Experiance
              </Text>
              <Text
                style={{
                  fontFamily: Font["poppins-semiBold"],
                  color: Colors.text,
                }}
              >
                {offer?.expYears}
              </Text>
            </View>

            <View
              style={{
                backgroundColor: "#FFF",
                paddingVertical: 10,
                paddingHorizontal: 10,
                marginLeft: 35,
                borderRadius: 8,
                width: 140,
              }}
            >
              <Text
                style={{
                  fontFamily: Font["poppins-regular"],
                  color: Colors.gray_100,
                  paddingVertical: Spacing / 2,
                }}
              >
                Duration
              </Text>
              <Text
                style={{
                  fontFamily: Font["poppins-semiBold"],
                  color: Colors.text,
                }}
              >
                {offer?.duration}
              </Text>
            </View>
          </View>

          <View>
            <Text
              style={{
                color: Colors.primary,
                fontFamily: Font["poppins-semiBold"],
                fontSize: Spacing * 2,
                marginBottom: Spacing * 2,
                textAlign: "left",
              }}
            >
              Offer Description:
            </Text>

            {readMore ? (
              <Text
                style={{
                  color: Colors.gray,
                  fontFamily: Font["poppins-regular"],
                  fontSize: Spacing * 1.4,
                }}
              >
                <RenderHTML source={source} />
              </Text>
            ) : (
              <Text
                style={{
                  color: Colors.text,
                  fontFamily: Font["poppins-regular"],
                  fontSize: Spacing * 1.4,
                }}
              >
                <RenderHTML source={source2} />
                ...
              </Text>
            )}

            {offer?.description.length > Spacing * 45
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

          <ScrollView
            horizontal
            contentContainerStyle={{
              paddingVertical: Spacing,
              marginTop: Spacing,
              marginBottom: Spacing,
            }}
          >
            <View style={{ flexDirection: "row", paddingBottom: Spacing * 10 }}>
              {offer?.requiredSkills?.map(
                (
                  skills:
                    | string
                    | number
                    | boolean
                    | React.ReactElement<
                        any,
                        string | React.JSXElementConstructor<any>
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
                        borderRadius: Spacing * 2,
                        marginRight: Spacing,
                        backgroundColor: Colors.lightCooptalite,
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
          </ScrollView>
        </View>
      </ScrollView>

      {offer?.typeOffer !== "internal" ? (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
            position: "absolute",
            bottom: 0,
            backgroundColor: Colors.white,
          }}
        >
          <View
            style={{
              paddingHorizontal: Spacing * 2,
              paddingVertical: Spacing * 1.5,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: Spacing * 2,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: Colors.primary,
                paddingHorizontal: Spacing * 3,
                paddingVertical: Spacing * 2,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-evenly",
                borderRadius: Spacing,
                width: 170,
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
          </View>

          <View
            style={{
              paddingHorizontal: Spacing * 2,
              paddingVertical: Spacing * 1.5,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: Spacing * 2,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: Colors.gray,
                paddingHorizontal: Spacing * 3,
                paddingVertical: Spacing * 2,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-evenly",
                borderRadius: Spacing,
                width: 170,
              }}
              onPress={() => setShow(!show)}
            >
              {loadingCoopt ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Text
                  style={{
                    fontFamily: Font["poppins-semiBold"],
                    color: Colors.onPrimary,
                    fontSize: Spacing * 1.7,
                    marginLeft: Spacing / 2,
                  }}
                >
                  Share
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
            position: "absolute",
            bottom: 0,
            backgroundColor: Colors.white,
          }}
        >
          <View
            style={{
              paddingHorizontal: Spacing * 2,
              paddingVertical: Spacing * 1.5,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: Spacing * 2,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: Colors.primary,
                paddingHorizontal: Spacing * 3,
                paddingVertical: Spacing * 2,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-evenly",
                borderRadius: Spacing,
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
                    ? Spacing * 40
                    : Spacing * 70
                  : Height < 700
                  ? Spacing * 35
                  : Spacing * 65,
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
                flexDirection: "row",
                justifyContent: "center",
                maxHeight: "100%",
                maxWidth: "100%",
              }}
            >
              <TouchableOpacity
                style={{
                  backgroundColor: Colors.lightCooptalite,
                  borderRadius: Spacing,
                  marginLeft: Spacing,
                  marginTop: Spacing,
                }}
                onPress={handelShareCv}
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
                  Share CV
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: Colors.lightCooptalite,
                  borderRadius: Spacing,
                  marginLeft: Spacing,
                  marginTop: Spacing,
                }}
                onPress={() => onShare(false, "")}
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
                  Share Link
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default OfferDetails;
