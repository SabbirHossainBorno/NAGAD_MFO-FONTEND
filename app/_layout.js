// app/_layout.js - REMOVE THE HIDING LOGIC
import { Stack } from "expo-router";
import { ThemeProvider } from "../constants/ThemeContext";
import { LanguageProvider } from "../constants/LanguageContext";
import { LoadingProvider, useLoading } from "../constants/LoadingContext";
import { useTheme } from "../constants/ThemeContext";
import { View, StyleSheet } from "react-native";

function RootLayoutContent() {
  const { theme } = useTheme();
  // Remove the isLoading check - let the modal handle loading
  // const { isLoading } = useLoading();  // DELETE THIS
  
  // if (isLoading) {
  //   return null;  // DELETE THIS - causes blank screen
  // }
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: 'transparent',
            },
          }}
        />
      </View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <LoadingProvider>
          <RootLayoutContent />
        </LoadingProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    marginTop: -1,
  },
});