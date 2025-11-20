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
import { ActivityIndicator, Avatar, Button, Card, IconButton, Text as TextPaper } from "react-native-paper";
import Icon, { Icons } from "../../components/Icons";
import moment from "moment";
import { toEuro } from "../../constants/Others";
import { useToast } from "react-native-toast-notifications";
import * as DocumentPicker from "expo-document-picker";

type Props = NativeStackScreenProps<RootStackParamList, "NDF">;

const NDF: React.FC<Props> = ({ navigation: { navigate }, ...props }) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<{
    index: number;
    parvalue: string;
  }>({ index: 0, parvalue: "all" });
  const [avatar, setavatar] = useState<string>("");
  const [search, setsearch] = useState<string>("");
  const [userData, setuserData] = useState<any>();
  const [Loading, setLoading] = useState<boolean>(true);
  const [CardLoading, setCardLoading] = useState<any>();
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

  const getNDF = async () => {
    await fetch(`https://www.cooptalite.fr:8443/api/NoteFrais/user/month/rec/${userData?._id}/${moment().format("YYYY-MM")}`, {
      ///${userData?._id}/${moment().format("YYYY-MM")}
      method: "GET",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${userData?.token}`,
      },
    })
      .then((response) => response.json())
      .then((res) => {
        setNDF(res);
      });

    setLoading(false);
  };
  useEffect(() => {
    if (!isEmpty(userData)) {
      getNDF();
    }
  }, [userData]);

  const toast = useToast();
  const upload = async (singleFile: any, el: any) => {
    // Check if any file is selected or not
    setCardLoading(el.index);
    let res = await SecureStore.getItemAsync("user");
    const user = JSON.parse(res ?? "");

    let responseJson;
    if (singleFile != null) {
      // If file selected then create FormData
      const fileToUpload = singleFile;
      const datas = new FormData();

      const filenameWithExtension = fileToUpload.uri.substring(fileToUpload.uri.lastIndexOf("/") + 1);
      const filename = filenameWithExtension.substring(0, filenameWithExtension.lastIndexOf("."));
      const extension = filenameWithExtension.substring(filenameWithExtension.lastIndexOf(".") + 1);

      const fileData = {
        name: `${filename}.${extension}`,
        uri: fileToUpload.uri,
      };
      datas.append("file", fileData as any);
      // Please change file upload URL
      let res = await fetch("https://cooptalite.fr:8443/upload", {
        method: "post",
        body: datas,
        headers: {
          "Content-Type": "multipart/form-data", // add this
        },
      });

      responseJson = await res?.json();
      await fetch(`https://www.cooptalite.fr:8443/api/NoteFrais/${el?._id}`, {
        ///${userData?._id}/${moment().format("YYYY-MM")}
        method: "PUT",
        body: JSON.stringify({
          ...el,
          file: responseJson?.filename,
        }),
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${userData?.token}`,
        },
      })
        .then((res) => {
          getNDF();
          toast.show("done, your NDF justification uplaoded succefully 👌", {
            type: "success",
            placement: "top",
            duration: 4000,
            animationType: "slide-in", //zoom-in
          });
        })
        .catch((err) => {
          console.log("testtttttttttt++++++++++++++", err);
        });
      setCardLoading(null);
    } else {
      setCardLoading(null);

      // If no file selected the show alert
      alert("Please Select File first");
    }
  };

  const uploadNDF = async (el) => {
    let result: any = await DocumentPicker.getDocumentAsync({ type: "*/*" });

    if (!result.cancelled && result.assets[0]?.uri) {
      upload(result.assets[0], el);
    }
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
            NDF justification upload
          </TextPaper>
          {isEmpty(NDF) ? (
            <TextPaper variant="bodyLarge" style={{ color: Colors.danger, fontWeight: "900", textAlign: "center" }}>
              <Icon name="info" type={Icons.Feather} /> NDF does not exist, if you want to upload justificatif please visit
              <TextPaper variant="titleMedium" onPress={() => Linking.openURL("https://www.cooptalite.fr")}>
                {" "}
                cooptalite.fr
              </TextPaper>{" "}
              and create NDF
            </TextPaper>
          ) : (
            NDF.map((el, index) => {
              let NDF: any = {};
              if (!NDF) {
                NDF = {
                  status: "not found",
                };
              } else NDF = el;

              return index === CardLoading ? (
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
              ) : (
                <Card
                  style={{
                    marginBottom: Spacing * 2,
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

                  {NDF.status !== "not found" ? (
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
                          <Icon name="info" type={Icons.Feather} /> &nbsp; this action will upload the NDF justification directly
                        </TextPaper>
                      </Card.Content>

                      <Card.Actions style={{ alignSelf: "center" }}>
                        {el.file && (
                          <Button
                            icon="download"
                            mode="outlined"
                            onPress={() => {
                              Linking.openURL(`https://www.cooptalite.fr:8443/upload/${el.file}`);
                            }}
                          >
                            preview
                          </Button>
                        )}
                        <Button
                          icon="check"
                          mode="contained"
                          onPress={() => {
                            uploadNDF({ ...el, index });
                          }}
                        >
                          upload my NDF
                        </Button>
                      </Card.Actions>
                    </Card>
                  ) : (
                    <TextPaper variant="bodyLarge" style={{ color: Colors.danger, fontWeight: "900", textAlign: "center" }}>
                      <Icon name="info" type={Icons.Feather} /> NDF does not exist, if you want to upload justificatif please
                      visit
                      <TextPaper variant="titleMedium" onPress={() => Linking.openURL("https://www.cooptalite.fr")}>
                        {" "}
                        cooptalite.fr
                      </TextPaper>{" "}
                      and create NDF
                    </TextPaper>
                  )}
                </Card>
              );
            })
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

export default NDF;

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
