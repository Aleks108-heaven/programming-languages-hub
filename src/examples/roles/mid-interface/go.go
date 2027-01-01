// The consumer defines only the behaviour it needs
type OrderStore interface {
	Save(ctx context.Context, o Order) error
}

type Checkout struct {
	store OrderStore // PostgreSQL in production, an in-memory fake in tests
}

func (c *Checkout) PlaceOrder(ctx context.Context, o Order) error {
	if err := o.Validate(); err != nil {
		return fmt.Errorf("invalid order: %w", err)
	}
	return c.store.Save(ctx, o)
}
