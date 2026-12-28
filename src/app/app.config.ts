import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // Conexión con el proyecto de Firebase
    provideFirebaseApp(() => initializeApp(environment.firebase)),

    // Firestore (base de datos)
    provideFirestore(() => getFirestore()),

    // Storage (fotos y vídeos)
    provideStorage(() => getStorage()),
  ],
};