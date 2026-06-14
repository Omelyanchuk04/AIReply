import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { Shadow } from "react-native-shadow-2";
import { useTheme } from "../ThemeContext";

// 🔥 Правильний шлях запам'ятав!
import ThemeIcon from "../../components/ThemeIcon";

export default function LoginScreen() {
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bgMain }]}>
      {/* Кнопка перемикання теми */}
      <View style={styles.themeBtnContainer}>
        {/* 🔥 Жодних rgba! Тільки чисті кольори з нашого ThemeContext, як на вебі */}
        <Shadow
          distance={5}
          startColor={theme.shadowLight}
          offset={[-3, -3]}
          style={{ borderRadius: 25 }}
        >
          <Shadow
            distance={5}
            startColor={theme.shadowDark}
            offset={[3, 3]}
            style={{ borderRadius: 25 }}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.themeBtn, { backgroundColor: theme.bgMain }]}
              onPress={toggleTheme}
            >
              <ThemeIcon />
            </TouchableOpacity>
          </Shadow>
        </Shadow>
      </View>

      {/* Головна картка Логіну */}
      <Shadow
        distance={15}
        startColor={theme.shadowLight}
        offset={[-6, -6]}
        style={{ borderRadius: 30 }}
      >
        <Shadow
          distance={15}
          startColor={theme.shadowDark}
          offset={[6, 6]}
          style={{ borderRadius: 30 }}
        >
          <View style={[styles.card, { backgroundColor: theme.bgMain }]}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Welcome Back
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Sign in to your account
            </Text>

            {/* Поля входу */}
            <View
              style={[
                styles.inputWrapper,
                {
                  borderColor: theme.shadowDark,
                  backgroundColor: theme.bgMain,
                },
              ]}
            >
              <TextInput
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Email address"
                placeholderTextColor={theme.textSecondary}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View
              style={[
                styles.inputWrapper,
                {
                  borderColor: theme.shadowDark,
                  backgroundColor: theme.bgMain,
                },
              ]}
            >
              <TextInput
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Password"
                placeholderTextColor={theme.textSecondary}
                value={password}
                secureTextEntry
                onChangeText={setPassword}
              />
            </View>

            {/* Кнопка Sign In */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={{ width: "100%", marginTop: 20 }}
            >
              <Shadow
                distance={5}
                startColor={theme.shadowLight}
                offset={[-3, -3]}
                style={{ width: "100%", borderRadius: 15 }}
              >
                <Shadow
                  distance={5}
                  startColor={theme.shadowDark}
                  offset={[3, 3]}
                  style={{ width: "100%", borderRadius: 15 }}
                >
                  <View
                    style={[styles.loginBtn, { backgroundColor: theme.bgMain }]}
                  >
                    <Text
                      style={[
                        styles.loginBtnText,
                        { color: theme.textPrimary },
                      ]}
                    >
                      Sign In
                    </Text>
                  </View>
                </Shadow>
              </Shadow>
            </TouchableOpacity>
          </View>
        </Shadow>
      </Shadow>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  themeBtnContainer: { position: "absolute", top: 50, right: 20, zIndex: 10 },
  themeBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  card: { width: 320, padding: 30, borderRadius: 30, alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 5 },
  subtitle: { fontSize: 14, marginBottom: 30 },
  inputWrapper: {
    width: "100%",
    borderRadius: 15,
    borderWidth: 1,
    marginBottom: 15,
    overflow: "hidden",
  },
  input: { width: "100%", padding: 15, fontSize: 16 },
  loginBtn: {
    width: "100%",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },
  loginBtnText: { fontSize: 16, fontWeight: "600" },
});
