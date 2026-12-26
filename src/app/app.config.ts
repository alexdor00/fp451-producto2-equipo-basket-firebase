import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // 1. Conectar con mi proyecto de Firebase
    provideFirebaseApp(() => initializeApp(environment.firebase)),

    // 2. Preparar Firestore (la base de datos)
    provideFirestore(() => getFirestore()),

    // 3. Preparar Storage (fotos y vídeos)
    provideStorage(() => getStorage()),
  ],
};