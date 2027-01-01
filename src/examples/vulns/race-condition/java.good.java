import java.sql.*;

class RaceConditionGood {
    // [show]
    static void withdraw(Connection db, long accountId, long amount) throws SQLException {
        var change = db.prepareStatement(
            "UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?");
        change.setLong(1, amount);
        change.setLong(2, accountId);
        change.setLong(3, amount);
        if (change.executeUpdate() == 0) { // one step: check and change together
            throw new IllegalStateException("not enough money");
        }
    }
    // [/show]
}
