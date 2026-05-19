import { EventEmitter } from "node:events";

export interface PriceUpdatedEvent {
  type: "PriceUpdated";
  equityId: number;
  ticker: string;
  price: number;
  previousPrice: number;
  openPrice: number;
  timestamp: string;
}

export interface PortfolioRevaluedEvent {
  type: "PortfolioRevalued";
  clientId: number;
  totalValue: number;
  previousValue: number;
  timestamp: string;
}

export interface RiskThresholdBreachedEvent {
  type: "RiskThresholdBreached";
  alertId: number;
  clientId: number;
  ruleType: string;
  severity: string;
  details: string;
  portfolioValue: number;
  timestamp: string;
}

export interface AIInsightGeneratedEvent {
  type: "AIInsightGenerated";
  insightId: number;
  alertId: number;
  clientId: number;
  severity: string;
  timestamp: string;
}

export type AppEvent =
  | PriceUpdatedEvent
  | PortfolioRevaluedEvent
  | RiskThresholdBreachedEvent
  | AIInsightGeneratedEvent;

class AppEventBus extends EventEmitter {
  publish(event: AppEvent): void {
    this.emit(event.type, event);
    this.emit("*", event);
  }

  subscribe<T extends AppEvent>(
    eventType: T["type"],
    handler: (event: T) => void | Promise<void>
  ): void {
    this.on(eventType, (event: T) => {
      Promise.resolve(handler(event)).catch(() => {});
    });
  }
}

export const eventBus = new AppEventBus();
eventBus.setMaxListeners(50);
