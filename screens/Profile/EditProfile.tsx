import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { MaterialIcons } from "@expo/vector-icons";

import Spacing from "../../constants/Spacing";
import Colors from "../../constants/Colors";
import FontSize from "../../constants/FontSize";

import DatePicker, { getFormatedDate } from "react-native-modern-datepicker";
import { RootStackParamList } from "../../types";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import Font from "../../constants/Font";
import AppTextInput from "../../components/AppTextInput";
import * as SecureStore from "expo-secure-store";
import { useToast } from "react-native-toast-notifications";
import { isEmpty, isNil } from "lodash";
import DocumentPicker from "react-native-document-picker";
import { ActivityIndicator } from "react-native-paper";

type Props = NativeStackScreenProps<RootStackParamList, "EditProfile">;

const EditProfile: React.FC<Props> = ({ navigation: { navigate } }: any) => {
  const [selectedImage, setSelectedImage] = useState("");
  const [user, setUser] = useState<any>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("");
  const [site, setsite] = useState("");

  const [openStartDatePicker, setOpenStartDatePicker] = useState(false);
  const today = new Date();
  const [focused, setFocused] = useState<boolean>(false);
  const [loading, setloading] = useState<boolean>(false);
  const [loadingImg, setloadingImg] = useState<boolean>(false);
  //const startDate = getFormatedDate(today.setDate(today.getDate() + 1), "YYYY/MM/DD");
  const [selectedStartDate, setSelectedStartDate] = useState("01/01/1990");
  const [startedDate, setStartedDate] = useState("12/12/2023");
  const toast = useToast();
  const [singleFile, setSingleFile] = useState(null);

  async function getValueFor(key: string) {
    let result = await SecureStore.getItemAsync(key);
    if (result) {
      setUser(JSON.parse(result));
      setEmail(JSON.parse(result)?.profileData?.userAbout?.email);
      setPassword("");
      setName(JSON.parse(result)?.profileData?.header?.username);
      setCountry(JSON.parse(result)?.profileData?.userAbout?.lives);
      setsite(JSON.parse(result)?.profileData?.userAbout?.website);
      setSelectedImage(
        `https://www.cooptalite.fr:8443/upload/${
          JSON.parse(result)?.profileData?.header?.avatar
        }`
      );
    }
  }

  useEffect(() => {
    getValueFor("user");
  }, []);

  const EditProfile = async () => {
    const params = {
      profileData: {
        cvfile: null,
        header: {
          username: name,
          designation: null,
          contact: null,
          coverImg: null,
          avatar: singleFile,
        },
        userAbout: {
          about: null,
          lives: country,
          website: site,
          email: email,
        },
      },
      skills: null,
      availability: null,
    };

    await fetch(`https://www.cooptalite.fr:8443/api/user/myprofile/${user?._id}`, {
      method: "PUT",
      body: JSON.stringify({
        ...params,
      }),
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${user?.token}`,
      },
    })
      .then((response) => response.json())
      .then(async (res) => {
        if (res.statusCode) {
          toast.show("Error ", {
            type: "danger",
            placement: "top",
            duration: 4000,
            animationType: "slide-in", //zoom-in
          });
        } else {
          navigate("ScreenNavigator");
          toast.show(`Update Done`, {
            type: "success",
            placement: "top",
            duration: 4000,
            animationType: "zoom-in", //zoom-in
          });
        }
      });
  };

  const handleOnPressStartDate = () => {
    setOpenStartDatePicker(!openStartDatePicker);
  };

  const handleChangeStartDate = (propDate: any) => {
    setStartedDate(propDate);
  };

  const handleImageSelection = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 4],
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result?.assets[0].uri);
      uploadImage(result?.assets[0]);
    }
  };
console.log("selectedImage",selectedImage)
  const uploadImage = async (singleFile: any) => {
    setloading(true);
    // Check if any file is selected or not
    let responseJson;
    if (singleFile != null) {
      // If file selected then create FormData
      const fileToUpload = singleFile;
      console.log("imageData", fileToUpload);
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
      datas.append("file", fileData);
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
        console.log("Upload", responseJson);
        setSingleFile(responseJson?.filename);
        setloading(false);
        return responseJson?.filename;
      } else {
        setloading(false);
        console.log("errrrrrrrr", responseJson);
        return null;
      }
    } else {
      setloading(false);
      alert("Please Select File first");
    }
     setloading(false);
  };

  // function renderDatePicker() {
  //   return (
  //     <Modal
  //       animationType="slide"
  //       transparent={true}
  //       visible={openStartDatePicker}
  //     >
  //       <View
  //         style={{
  //           flex: 1,
  //           alignItems: "center",
  //           justifyContent: "center",
  //         }}
  //       >
  //         <View
  //           style={{
  //             margin: 20,
  //             backgroundColor: Colors.primary,
  //             alignItems: "center",
  //             justifyContent: "center",
  //             borderRadius: 20,
  //             padding: 35,
  //             width: "90%",
  //             shadowColor: "#000",
  //             shadowOffset: {
  //               width: 0,
  //               height: 2,
  //             },
  //             shadowOpacity: 0.25,
  //             shadowRadius: 4,
  //             elevation: 5,
  //           }}
  //         >
  //           <DatePicker
  //             mode="calendar"
  //             minimumDate={startDate}
  //             selected={startedDate}
  //             onDateChange={handleChangeStartDate}
  //             onSelectedChange={(date: any) => setSelectedStartDate(date)}
  //             options={{
  //               backgroundColor: Colors.primary,
  //               textHeaderColor: Colors.white,
  //               textDefaultColor: Colors.white,
  //               selectedTextColor: Colors.white,
  //               mainColor: Colors.darkText,
  //               textSecondaryColor: Colors.white,
  //               borderColor: "rgba(122,146,165,0.1)",
  //             }}
  //           />

  //           <TouchableOpacity onPress={handleOnPressStartDate}>
  //             <Text style={{ fontFamily: Font["poppins-bold"], color: Colors.white }}>Close</Text>
  //           </TouchableOpacity>
  //         </View>
  //       </View>
  //     </Modal>
  //   );
  // }
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: Colors.white,
        paddingHorizontal: 22,
      }}
    >
      <View
        style={{
          marginHorizontal: 12,
          flexDirection: "row",
          justifyContent: "center",
        }}
      >
        <TouchableOpacity
          onPress={() => navigate("Profile")}
          style={{
            position: "absolute",
            left: 0,
          }}
        >
          <MaterialIcons
            name="keyboard-arrow-left"
            size={24}
            color={Colors.black}
          />
        </TouchableOpacity>

        <Text style={{ fontFamily: Font["poppins-bold"] }}>Edit Profile</Text>
      </View>

      <ScrollView>
        <View
          style={{
            alignItems: "center",
            marginVertical: 22,
          }}
        >
          <TouchableOpacity onPress={handleImageSelection}>


            {!isEmpty(selectedImage) && (
              <Image
                source={{ uri: selectedImage }}
                style={{
                  height: 170,
                  width: 170,
                  borderRadius: 85,
                  borderWidth: 2,
                  opacity: !loadingImg ? 1 : 0,
                  borderColor: Colors.primary,
                }}
                // onLoadStart={() => setloadingImg(!loadingImg)}
                // onLoadEnd={() => setloadingImg(!loadingImg)}
              />
            )}

            <View
              style={{
                position: "absolute",
                bottom: 0,
                right: 10,
                opacity: !loadingImg ? 1 : 0,
                zIndex: 9999,
              }}
            >
              <MaterialIcons
                name="photo-camera"
                size={32}
                color={Colors.primary}
              />
            </View>
          </TouchableOpacity>
        </View>

        <View>
          <View
            style={{
              flexDirection: "column",
              marginBottom: 6,
            }}
          >
            <Text style={{ fontFamily: Font["poppins-bold"] }}>Name</Text>

            <AppTextInput
              placeholder="Email"
              value={name}
              onChangeText={(value: any) => setName(value)}
              editable={true}
            />
          </View>

          <View
            style={{
              flexDirection: "column",
              marginBottom: 6,
            }}
          >
            <Text style={{ fontFamily: Font["poppins-bold"] }}>Email</Text>

            <View>
              <AppTextInput
                placeholder="Email"
                value={email}
                onChangeText={(value: any) => setEmail(value)}
                editable={true}
              />
            </View>
          </View>

          {/* <View
            style={{
              flexDirection: "column",
              marginBottom: 6,
            }}
          >
            <Text style={{ fontFamily: Font["poppins-bold"] }}>Date or Birth</Text>
            <TouchableOpacity
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onPress={handleOnPressStartDate}
              style={[{
                width: "100%",
                fontFamily: Font["poppins-regular"],
                fontSize: FontSize.small,
                backgroundColor: Colors.lightPrimary,
                padding: Spacing * 2,
                borderRadius: Spacing,
                marginVertical: Spacing,
                justifyContent: "center",
                paddingLeft: 8,
              }, focused && {
                borderWidth: 3,
                borderColor: Colors.primary,
                shadowOffset: { width: 4, height: Spacing },
                shadowColor: Colors.primary,
                shadowOpacity: 0.2,
                shadowRadius: Spacing,
              }]}
            >
              <Text>{selectedStartDate}</Text>
            </TouchableOpacity>
          </View> */}
        </View>

        <View
          style={{
            flexDirection: "column",
            marginBottom: 6,
          }}
        >
          <Text style={{ fontFamily: Font["poppins-bold"] }}>Country</Text>

          <View>
            <AppTextInput
              placeholder="Country"
              value={country}
              onChangeText={(value: any) => setCountry(value)}
              editable={true}
            />
          </View>
        </View>

        <View
          style={{
            flexDirection: "column",
            marginBottom: 6,
          }}
        >
          <Text style={{ fontFamily: Font["poppins-bold"] }}>Web Site</Text>

          <View>
            <AppTextInput
              placeholder="Web Site"
              value={site}
              onChangeText={(value: any) => setsite(value)}
              editable={true}
            />
          </View>
        </View>

        <TouchableOpacity
          style={{
            backgroundColor: Colors.primary,
            height: 44,
            borderRadius: 6,
            alignItems: "center",
            justifyContent: "center",
          }}
          onPress={() => EditProfile()}
        >
 
            <Text
              style={{
                fontFamily: Font["poppins-bold"],
                color: Colors.white,
              }}
            >
              Save Change
            </Text>

        </TouchableOpacity>

        {/* {renderDatePicker()} */}
      </ScrollView>
    </SafeAreaView>
  );
};

export default EditProfile;
