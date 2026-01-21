import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface TrackingInfo {
  trackingNumber: string;
  status: 'en_transit' | 'livre' | 'en_preparation' | 'expedie' | 'probleme';
  currentLocation: string;
  estimatedDelivery: string;
  recipient: string;
  sender: string;
  timeline: TrackingEvent[];
}

interface TrackingEvent {
  date: string;
  time: string;
  location: string;
  status: string;
  description: string;
  completed: boolean;
}

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tracking.html',
  styleUrl: './tracking.css'
})
export class TrackingComponent {
  trackingNumber = signal('');
  trackingInfo = signal<TrackingInfo | null>(null);
  loading = signal(false);
  error = signal('');

  // Mock data for demonstration
  private mockTrackingData: { [key: string]: TrackingInfo } = {
    'SL123456789': {
      trackingNumber: 'SL123456789',
      status: 'en_transit',
      currentLocation: 'Centre de tri Paris Nord',
      estimatedDelivery: '2026-01-17',
      recipient: 'Martin Dupont',
      sender: 'E-Commerce Store',
      timeline: [
        {
          date: '2026-01-15',
          time: '09:30',
          location: 'Entrepôt Lyon',
          status: 'Colis préparé',
          description: 'Votre colis a été préparé et emballé',
          completed: true
        },
        {
          date: '2026-01-15',
          time: '14:45',
          location: 'Entrepôt Lyon',
          status: 'Colis expédié',
          description: 'Votre colis a quitté notre entrepôt',
          completed: true
        },
        {
          date: '2026-01-16',
          time: '08:15',
          location: 'Centre de tri Paris Nord',
          status: 'En transit',
          description: 'Colis arrivé au centre de tri',
          completed: true
        },
        {
          date: '2026-01-16',
          time: '16:30',
          location: 'Centre de tri Paris Nord',
          status: 'En cours de livraison',
          description: 'Colis en cours de livraison',
          completed: false
        },
        {
          date: '2026-01-17',
          time: '10:00',
          location: '123 Rue de la Paix, Paris',
          status: 'Livré',
          description: 'Colis livré au destinataire',
          completed: false
        }
      ]
    },
    'SL987654321': {
      trackingNumber: 'SL987654321',
      status: 'livre',
      currentLocation: 'Livré',
      estimatedDelivery: '2026-01-16',
      recipient: 'Sophie Rousseau',
      sender: 'Tech Store',
      timeline: [
        {
          date: '2026-01-14',
          time: '11:00',
          location: 'Entrepôt Marseille',
          status: 'Colis préparé',
          description: 'Votre colis a été préparé et emballé',
          completed: true
        },
        {
          date: '2026-01-15',
          time: '07:30',
          location: 'Centre de tri Paris',
          status: 'En transit',
          description: 'Colis en transit vers le centre de livraison',
          completed: true
        },
        {
          date: '2026-01-16',
          time: '14:20',
          location: '456 Avenue des Champs, Paris',
          status: 'Livré',
          description: 'Colis livré et signé par le destinataire',
          completed: true
        }
      ]
    }
  };

  trackPackage() {
    const trackingNum = this.trackingNumber();
    if (!trackingNum.trim()) {
      this.error.set('Veuillez saisir un numéro de suivi');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.trackingInfo.set(null);

    // Simulate API call
    setTimeout(() => {
      const info = this.mockTrackingData[trackingNum];
      if (info) {
        this.trackingInfo.set(info);
      } else {
        this.error.set('Numéro de suivi introuvable. Vérifiez le numéro saisi.');
      }
      this.loading.set(false);
    }, 1500);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'livre': return 'bg-green-500';
      case 'en_transit': return 'bg-blue-500';
      case 'expedie': return 'bg-yellow-500';
      case 'en_preparation': return 'bg-orange-500';
      case 'probleme': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'livre': return 'Livré';
      case 'en_transit': return 'En transit';
      case 'expedie': return 'Expédié';
      case 'en_preparation': return 'En préparation';
      case 'probleme': return 'Problème';
      default: return 'Statut inconnu';
    }
  }

  resetSearch() {
    this.trackingNumber.set('');
    this.trackingInfo.set(null);
    this.error.set('');
  }
}
