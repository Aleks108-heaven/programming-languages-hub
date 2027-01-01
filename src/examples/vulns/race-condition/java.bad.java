import java.sql.*;

class RaceConditionBad {
    // [show]
    static void withdraw(Connection db, long accountId, long amount) throws SQLException {
        var read = db.prepareStatement("SELECT balance FROM accounts WHERE id = ?");
        read.setLong(1, accountId);
        var row = read.executeQuery();
        if (!row.next() || row.getLong(1) < amount) {
            throw new IllegalStateException("not enough money");
        }
        // another request can read the same balance here
        var write = db.prepareStatement("UPDATE accounts SET balance = ? WHERE id = ?");
        write.setLong(1, row.getLong(1) - amount);
        write.setLong(2, accountId);
        write.executeUpdate();
    }
    // [/show]
}
