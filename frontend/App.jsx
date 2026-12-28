import React from 'react'
import {KeyboardAvoidingView,Platform} from 'react-native'
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context'
import {StatusBar} from 'expo-status-bar'
import {s} from './src/styles/theme'
import {AppScreen} from './src/controllers/AppController'
export default function App(){return <SafeAreaProvider><SafeAreaView style={s.bg}><StatusBar style="light"/><KeyboardAvoidingView style={s.bg} behavior={Platform.OS==='ios'?'padding':undefined}><AppScreen/></KeyboardAvoidingView></SafeAreaView></SafeAreaProvider>}
