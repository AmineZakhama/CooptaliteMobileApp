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
import { isEmpty, isNil } from "lodash";
import { useIsFocused } from "@react-navigation/native";
import * as Animatable from "react-native-animatable";
import NotificationDropDown from "../../components/NotificationDropDown";
import LoadingDots from "react-native-loading-dots";
import { Avatar, Card, IconButton } from "react-native-paper";
import Icon, { Icons } from "../../components/Icons";

type Props = NativeStackScreenProps<RootStackParamList, "Other">;

const Other: React.FC<Props> = ({ navigation: { navigate }, ...props }) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<{
    index: number;
    parvalue: string;
  }>({ index: 0, parvalue: "all" });
  const [avatar, setavatar] = useState<string>("");
  const [search, setsearch] = useState<string>("");
  const [userData, setuserData] = useState<any>();
  // const [Loading, setLoading] = useState<boolean>(true);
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
        setavatar(`https://www.cooptalite.fr:8443/upload/${JSON.parse(userData)?.profileData?.header?.avatar}`);
        setuserData(JSON.parse(userData));
      }
    })();
  
  }, [isFocused]);
  console.log("avatar",avatar)
  // useEffect(() => {
  //   animate();
  // }, [isFocused]);

  return (
    // <Animatable.View ref={viewRef}>
    // !Loading ? (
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
  source={avatar ? { uri: avatar } : require('../../assets/images/user-03.jpg')} 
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

        <Card.Title
          title="Application"
          subtitle="List of application"
          left={(props) => <Icon type={Icons.Feather} name="edit" color={Colors.primary} />}
          right={(props) => (
            <IconButton
              {...props}
              icon="chevron-right"
              onPress={() => {
                navigate("Application");
              }}
            />
          )}
        />
        <Card.Title
          title="Cooptation"
          subtitle="List of Cooptation"
          left={(props) => <Icon type={Icons.Feather} name="loader" color={Colors.primary} />}
          right={(props) => (
            <IconButton
              {...props}
              icon="chevron-right"
              onPress={() => {
                navigate("Cooptation");
              }}
            />
          )}
        />
        <Card.Title
          title="Jakpot"
          subtitle="My jackpot"
          left={(props) => <Icon type={Icons.Feather} name="briefcase" color={Colors.primary} />}
          right={(props) => (
            <IconButton
              {...props}
              icon="chevron-right"
              onPress={() => {
                navigate("Jakpot");
              }}
            />
          )}
        />
        <Card.Title
          title="Compte Res"
          subtitle="My Compte Resultat"
          left={(props) => <Icon type={Icons.Feather} name="briefcase" color={Colors.primary} />}
          right={(props) => (
            <IconButton
              {...props}
              icon="chevron-right"
              onPress={() => {
                navigate("ComptRes");
              }}
            />
          )}
        />
        <Card.Title
          title="Status"
          subtitle="My status"
          left={(props) => <Icon type={Icons.Feather} name="check-square" color={Colors.primary} />}
          right={(props) => (
            <IconButton
              {...props}
              icon="chevron-right"
              onPress={() => {
                navigate("Status");
              }}
            />
          )}
        />
        <Card.Title
          title="CRA"
          subtitle="Quick fill my CRA"
          left={(props) => <Icon type={Icons.Feather} name="calendar" color={Colors.primary} />}
          right={(props) => (
            <IconButton
              {...props}
              icon="chevron-right"
              onPress={() => {
                navigate("Cra");
              }}
            />
          )}
        />
        <Card.Title
          title="Note de frais"
          subtitle="Ajouter justificatif NDF"
          left={(props) => <Icon type={Icons.Feather} name="calendar" color={Colors.primary} />}
          right={(props) => (
            <IconButton
              {...props}
              icon="chevron-right"
              onPress={() => {
                navigate("NDF");
              }}
            />
          )}
        />
      </ScrollView>
    </SafeAreaView>
    // ) : (
    //   <View style={styles.loadingScreen}>
    //     <View style={styles.dotsWrapper}>
    //       <LoadingDots colors={["#00aaa8", "#008987", "#006e6d", "#005957"]} />
    //     </View>
    //   </View>
    // )
    // </Animatable.View>
  );
};

export default Other;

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
